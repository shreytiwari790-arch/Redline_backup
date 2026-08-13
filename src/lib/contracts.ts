import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query as fbQuery,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore'
import { auth, db } from './firebase'
import type { Analysis } from '../AnalysisContext'

const COLLECTION = 'contracts'

/** Lightweight row for the library list (no heavy analysis payload). */
export interface StoredContractMeta {
  id: string
  created_at: string
  file_name: string
  title: string
  risk_score: number | null
  verdict: string | null
  parties_text: string | null
}

/** Result envelope so the UI can distinguish "empty list" from "error occurred". */
export interface ListResult {
  rows: StoredContractMeta[]
  error: string | null
}

function partiesText(a: Analysis): string {
  const names = [a.contract.parties.client?.name, a.contract.parties.freelancer?.name].filter(Boolean)
  return names.join(' vs ')
}

function buildSearch(
  a: Analysis,
  title: string = a.contract.title,
  fileName: string = a.contract.fileName,
  parties: string = partiesText(a),
): string {
  const clauseTitles = a.clauses.map((c) => c.title).join(' ')
  return [title, fileName, parties, clauseTitles].filter(Boolean).join(' · ').toLowerCase()
}

function toIso(v: unknown): string {
  if (v instanceof Timestamp) return v.toDate().toISOString()
  if (typeof v === 'string') return v
  return new Date().toISOString()
}

/** Insert a new analyzed contract. Returns the new doc id — throws on real
 *  errors (caller can catch and surface). */
export async function saveContract(userId: string, a: Analysis): Promise<string | null> {
  if (!db) {
    console.warn('[contracts] saveContract skipped — Firestore not configured')
    return null
  }
  try {
    console.log('[contracts] writing to Firestore collection', COLLECTION, 'for user', userId)
    const ref = await addDoc(collection(db, COLLECTION), {
      userId,
      fileName: a.contract.fileName,
      title: a.contract.title,
      riskScore: a.contract.riskScore,
      verdict: a.contract.verdict,
      partiesText: partiesText(a),
      searchText: buildSearch(a),
      analysis: a,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
    console.log('[contracts] wrote document', ref.id)
    return ref.id
  } catch (err) {
    // Re-throw so App.tsx can catch and show the message. Also log so the
    // console has the full FirebaseError for debugging.
    console.error('[contracts] saveContract FAILED:', err)
    throw err
  }
}

/** List the current user's contracts. No composite index required — we sort
 *  and filter client-side after fetching by userId only. */
export async function listContracts(queryStr = ''): Promise<ListResult> {
  if (!db) return { rows: [], error: 'Firestore not configured (missing env vars).' }
  if (!auth?.currentUser) return { rows: [], error: 'You must be signed in to see your contracts.' }
  try {
    const q = fbQuery(
      collection(db, COLLECTION),
      where('userId', '==', auth.currentUser.uid),
      limit(300),
    )
    const snap = await getDocs(q)
    console.log(`[contracts] fetched ${snap.size} rows for user ${auth.currentUser.uid}`)
    const needle = queryStr.trim().toLowerCase()
    const rows = snap.docs
      .map((d) => {
        const x = d.data() as Record<string, unknown>
        return {
          _search: ((x.searchText as string) ?? '').toLowerCase(),
          _createdAtIso: toIso(x.createdAt),
          row: {
            id: d.id,
            created_at: toIso(x.createdAt),
            file_name: (x.fileName as string) ?? '',
            title: (x.title as string) ?? '',
            risk_score: typeof x.riskScore === 'number' ? (x.riskScore as number) : null,
            verdict: (x.verdict as string) ?? null,
            parties_text: (x.partiesText as string) ?? null,
          } as StoredContractMeta,
        }
      })
      .filter((r) => !needle || r._search.includes(needle))
      // Client-side sort by createdAt desc so we don't need a composite index.
      .sort((a, b) => b._createdAtIso.localeCompare(a._createdAtIso))
      .map((r) => r.row)
    return { rows, error: null }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    console.error('[contracts] listContracts FAILED:', err)
    return { rows: [], error: msg }
  }
}

export async function getContractAnalysis(id: string): Promise<Analysis | null> {
  if (!db) return null
  try {
    const snap = await getDoc(doc(db, COLLECTION, id))
    if (!snap.exists()) return null
    const data = snap.data() as { analysis?: Analysis }
    return data.analysis ?? null
  } catch (err) {
    console.error('[contracts] getContractAnalysis FAILED:', err)
    return null
  }
}

export async function renameContract(
  id: string,
  title: string,
  fileName: string,
  parties: string | null,
): Promise<boolean> {
  if (!db) return false
  try {
    const snap = await getDoc(doc(db, COLLECTION, id))
    const analysis = snap.exists() ? (snap.data() as { analysis?: Analysis }).analysis : null
    const searchText = analysis
      ? buildSearch(analysis, title, fileName, parties ?? '')
      : [title, fileName, parties ?? ''].filter(Boolean).join(' · ').toLowerCase()
    await updateDoc(doc(db, COLLECTION, id), {
      title,
      searchText,
      updatedAt: serverTimestamp(),
    })
    return true
  } catch (err) {
    console.error('[contracts] renameContract FAILED:', err)
    return false
  }
}

export async function deleteContract(id: string): Promise<boolean> {
  if (!db) return false
  try {
    await deleteDoc(doc(db, COLLECTION, id))
    return true
  } catch (err) {
    console.error('[contracts] deleteContract FAILED:', err)
    return false
  }
}
