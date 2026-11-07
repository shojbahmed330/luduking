/** Read every page rather than silently using the Data API's first 1,000 rows.
 * Callers must use a unique, stable order (normally id) for range pagination.
 */
export async function fetchAllRows<T, E>(
  fetchPage: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: E | null }>,
) {
  const rows: T[] = [];
  const pageSize = 500;
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await fetchPage(from, from + pageSize - 1);
    // Never return a partial total when a later page fails.
    if (error) return { data: null, error };
    if (!data) return { data: null, error: new Error("Could not load complete records") };
    rows.push(...data);
    if (data.length < pageSize) return { data: rows, error: null };
  }
}