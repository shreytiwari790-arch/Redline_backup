import { supabase } from './supabase'
import type { Analysis } from '../AnalysisContext'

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

function partiesText(a: Analysis): string {
  const names = [a.contract.parties.client?.name, a.contract.parties.freelancer?.name].filter(Boolean)
  return names.join(' vs ')
}

/** Everything searchable, concatenated into one column for fast ilike/trigram search. */
function searchText(a: Analysis): string {
  const parties = [a.contract.parties.client?.name, a.contract.parties.freelancer?.name].filter(Boolean).join(' ')
  const clauseTitles = a.clauses.map((c) => c.title).join(' ')
  return [a.contract.title, a.contract.fileName, parties, clauseTitles].filter(Boolean).join(' · ')
}

/** Insert a new analyzed contract. Returns the new row id, or null on failure. */
export async function saveContract(userId: string, a: Analysis): Promise<string | null> {
  if (!supabase) return null
  const { data, error } = await supabase
    .from('contracts')
    .insert({
      user_id: userId,
      file_name: a.contract.fileName,
      title: a.contract.title,
      risk_score: a.contract.riskScore,
      verdict: a.contract.verdict,
      parties_text: partiesText(a),
      search_text: searchText(a),
      analysis: a,
    })
    .select('id')
    .single()
  if (error) {
    console.error('saveContract', error)
    return null
  }
  return data.id as string
}

/** List the current user's contracts, newest first, optionally filtered by a
 *  free-text query (matched server-side across title/file/parties/clauses). */
export async function listContracts(query = ''): Promise<StoredContractMeta[]> {
  if (!supabase) return []
  let q = supabase
    .from('contracts')
    .select('id, created_at, file_name, title, risk_score, verdict, parties_text')
    .order('created_at', { ascending: false })
    .limit(300)
  const trimmed = query.trim()
  if (trimmed) {
    // Escape ilike wildcards in user input
    const safe = trimmed.replace(/[%_]/g, (m) => '\\' + m)
    q = q.ilike('search_text', `%${safe}%`)
  }
  const { data, error } = await q
  if (error) {
    console.error('listContracts', error)
    return []
  }
  return (data ?? []) as StoredContractMeta[]
}

/** Fetch the full analysis for one saved contract. */
export async function getContractAnalysis(id: string): Promise<Analysis | null> {
  if (!supabase) return null
  const { data, error } = await supabase.from('contracts').select('analysis').eq('id', id).single()
  if (error) {
    console.error('getContractAnalysis', error)
    return null
  }
  return data.analysis as Analysis
}

/** Rename a contract's display title (keeps search_text in sync). */
export async function renameContract(
  id: string,
  title: string,
  fileName: string,
  parties: string | null,
): Promise<boolean> {
  if (!supabase) return false
  const newSearch = [title, fileName, parties ?? ''].filter(Boolean).join(' · ')
  const { error } = await supabase
    .from('contracts')
    .update({ title, search_text: newSearch, updated_at: new Date().toISOString() })
    .eq('id', id)
  if (error) console.error('renameContract', error)
  return !error
}

export async function deleteContract(id: string): Promise<boolean> {
  if (!supabase) return false
  const { error } = await supabase.from('contracts').delete().eq('id', id)
  if (error) console.error('deleteContract', error)
  return !error
}
