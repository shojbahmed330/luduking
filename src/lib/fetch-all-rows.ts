/** Read every page rather than silently using the Data API's first 1,000 rows.
 * Callers must use a unique, stable order (normally id) for range pagination.
 * After the first page, the following pages are requested two at a time so
 * long lists do not wait for one round trip per page.
 */
type Page<T, E> = { data: T[] | null; error: E | null };

export async function fetchAllRows<T, E>(
  fetchPage: (from: number, to: number) => PromiseLike<Page<T, E>>,
) {
  const rows: T[] = [];
  const pageSize = 500;
  const page = (from: number) => fetchPage(from, from + pageSize - 1);

  for (let from = 0; ; ) {
    const pages: Page<T, E>[] =
      from === 0 ? [await page(0)] : await Promise.all([page(from), page(from + pageSize)]);
    for (const { data, error } of pages) {
      // Never return a partial total when a later page fails.
      if (error) return { data: null, error };
      if (!data) return { data: null, error: new Error("Could not load complete records") };
      rows.push(...data);
      if (data.length < pageSize) return { data: rows, error: null };
    }
    from += pages.length * pageSize;
  }
}
