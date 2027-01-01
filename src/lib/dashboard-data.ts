import { supabase } from "@/integrations/supabase/client";
import { fetchAllRows } from "@/lib/fetch-all-rows";
import type { DuePayment } from "@/lib/dues";
import { getRowCountHints, rememberRowCounts } from "@/lib/row-count-hints";

export type Player = { id: string; name: string; is_irregular?: boolean | null };
export type Match = { id: string; match_date: string; created_by_name: string | null };
export type MatchResult = { match_id: string; player_id: string; position: number; fine_amount: number };
export type Payment = DuePayment;
export type Expense = { amount: number; expense_date: string; note: string | null; created_by_name: string | null };

export type DashboardData = {
  players: Player[];
  matches: Match[];
  matchResults: MatchResult[];
  expenses: Expense[];
  payments: Payment[];
};

// The last complete load is kept while the app stays open, so coming back to
// the dashboard shows it at once and refreshes in the background.
let cached: DashboardData | null = null;
let inFlight: Promise<DashboardData | null> | null = null;
let generation = 0;

export function getCachedDashboardData() {
  return cached;
}

/** Forget the kept records, e.g. when the person signs out. */
export function clearDashboardData() {
  generation += 1;
  cached = null;
  inFlight = null;
}

/** Loads every record the dashboard needs; null when any list is incomplete. */
export function loadDashboardData(): Promise<DashboardData | null> {
  if (inFlight) return inFlight;
  const startedIn = generation;
  const request = (async (): Promise<DashboardData | null> => {
    const hints = getRowCountHints();
    const hint = (key: string) => {
      const expectedRows = hints[key];
      return typeof expectedRows === "number" ? { expectedRows } : {};
    };
    const [pRes, mRes, mrRes, eRes, payRes] = await Promise.all([
      fetchAllRows((from, to) => supabase.from("players").select("id,name,is_irregular").order("id").range(from, to), hint("players")),
      fetchAllRows((from, to) => supabase.from("matches").select("id,match_date,created_by_name").order("id").range(from, to), hint("matches")),
      fetchAllRows((from, to) => supabase.from("match_results").select("match_id,player_id,position,fine_amount").order("id").range(from, to), hint("match_results")),
      fetchAllRows((from, to) => supabase.from("expenses").select("amount,expense_date,note,created_by_name").order("id").range(from, to), hint("expenses")),
      fetchAllRows((from, to) => supabase.from("payments").select("id,player_id,amount,paid_date,note,created_by_name").order("id").range(from, to), hint("payments")),
    ]);
    if ([pRes, mRes, mrRes, eRes, payRes].some((result) => result.error)) return null;
    const data: DashboardData = {
      players: pRes.data || [],
      matches: mRes.data || [],
      matchResults: mrRes.data || [],
      expenses: eRes.data || [],
      payments: payRes.data || [],
    };
    if (startedIn !== generation) return null;
    cached = data;
    rememberRowCounts({
      players: data.players.length,
      matches: data.matches.length,
      match_results: data.matchResults.length,
      expenses: data.expenses.length,
      payments: data.payments.length,
    });
    return data;
  })().catch(() => null);
  inFlight = request;
  void request.finally(() => {
    if (inFlight === request) inFlight = null;
  });
  return request;
}
