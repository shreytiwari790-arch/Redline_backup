import { createContext, useContext, type ReactNode } from 'react'
import {
  CLAUSES as SAMPLE_CLAUSES,
  CONTRACT as SAMPLE_CONTRACT,
  MARKET_STANDARDS as SAMPLE_MARKET,
  NEGOTIATION as SAMPLE_NEGOTIATION,
  SUGGESTIONS as SAMPLE_SUGGESTIONS,
  type Clause,
  type Contract,
  type MarketStandard,
  type NegotiationEntry,
  type Suggestion,
} from './data'

export interface Analysis {
  contract: Contract
  clauses: Clause[]
  suggestions: { mustHave: Suggestion[]; goodToHave: Suggestion[] }
  negotiation: Record<string, NegotiationEntry>
  marketStandards: MarketStandard[]
}

/** Response shape from `/api/analyze` — negotiation arrives as an array. */
export interface AnalysisApiResponse {
  contract: Contract
  clauses: Clause[]
  suggestions: { mustHave: Suggestion[]; goodToHave: Suggestion[] }
  negotiation: Array<{ clauseId: string; clauseTitle: string; tiers: NegotiationEntry['tiers'] }>
  marketStandards: MarketStandard[]
}

export const SAMPLE_ANALYSIS: Analysis = {
  contract: SAMPLE_CONTRACT,
  clauses: SAMPLE_CLAUSES,
  suggestions: SAMPLE_SUGGESTIONS,
  negotiation: SAMPLE_NEGOTIATION,
  marketStandards: SAMPLE_MARKET,
}

export function fromApi(res: AnalysisApiResponse): Analysis {
  const negotiation: Record<string, NegotiationEntry> = {}
  for (const entry of res.negotiation) {
    negotiation[entry.clauseId] = { clauseTitle: entry.clauseTitle, tiers: entry.tiers }
  }
  return {
    contract: res.contract,
    clauses: res.clauses,
    suggestions: res.suggestions,
    negotiation,
    marketStandards: res.marketStandards ?? [],
  }
}

const AnalysisCtx = createContext<Analysis>(SAMPLE_ANALYSIS)

export function AnalysisProvider({ value, children }: { value: Analysis; children: ReactNode }) {
  return <AnalysisCtx.Provider value={value}>{children}</AnalysisCtx.Provider>
}

export function useAnalysis(): Analysis {
  return useContext(AnalysisCtx)
}
