/** Read every page rather than silently using the Data API's first 1,000 rows.
 * Callers must use a unique, stable order (normally id) for range pagination.
 * Pages are requested in parallel rounds: the first round covers `expectedRows`
 * (one page when unknown), and each following round grows, so long lists do
 * not wait for one round trip per page.
 */
type Page<T, E> = { data: T[] | null; error: E | null };

const PAGE_SIZE = 500;
const MAX_PARALLEL_PAGES = 8;

export async function fetchAllRows<T, E>(
  fetchPage: (from: number, to: number) => PromiseLike<Page<T, E>>,
  options: { expectedRows?: number } = {},
) {
  const rows: T[] = [];
  const expected = Math.max(0, Math.floor(options.expectedRows ?? 0));
  // One page past the expected rows, so the short final page ends the read in the same round.
  let round = Math.min(MAX_PARALLEL_PAGES, Math.floor(expected / PAGE_SIZE) + 1);

  for (let from = 0; ; ) {
    const starts = Array.from({ length: round }, (_, i) => from + i * PAGE_SIZE);
    const pages: Page<T, E>[] = await Promise.all(
      starts.map((start) => fetchPage(start, start + PAGE_SIZE - 1)),
    );
    for (const { data, error } of pages) {
      // Never return a partial total when a later page fails.
      if (error) return { data: null, error };
      if (!data) return { data: null, error: new Error("Could not load complete records") };
      rows.push(...data);
      if (data.length < PAGE_SIZE) return { data: rows, error: null };
    }
    from += round * PAGE_SIZE;
    round = Math.min(MAX_PARALLEL_PAGES, round * 2);
  }
}
