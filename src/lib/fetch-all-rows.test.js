import { expect, test } from "bun:test";
import { fetchAllRows } from "./fetch-all-rows";

test("includes new match results after the first 1,000 records", async () => {
  const records = Array.from({ length: 1024 }, (_, id) => ({ id, fine: id % 4 === 2 ? 5 : id % 4 === 3 ? 10 : 0 }));
  const calls = [];
  const response = await fetchAllRows(async (from, to) => {
    calls.push([from, to]);
    return { data: records.slice(from, to + 1), error: null };
  });
  expect(response.data).toHaveLength(1024);
  expect(response.data?.at(-1)?.id).toBe(1023);
  expect(response.data?.reduce((sum, row) => sum + row.fine, 0)).toBe(3840);
  expect(calls).toEqual([[0, 499], [500, 999], [1000, 1499]]);
});

test("an exact page boundary is followed by an empty final page", async () => {
  const rows = Array.from({ length: 1000 }, (_, id) => ({ id }));
  const result = await fetchAllRows(async (from, to) => ({ data: rows.slice(from, to + 1), error: null }));
  expect(result.data).toEqual(rows);
});

test("later-page errors cannot become partial accounting totals", async () => {
  const error = new Error("Network unavailable");
  const result = await fetchAllRows(async (from) => from === 0
    ? { data: Array.from({ length: 500 }, (_, id) => ({ id })), error: null }
    : { data: null, error });
  expect(result.data).toBeNull();
  expect(result.error).toBe(error);
});

test("following full pages can load concurrently, without changing row order", async () => {
  const rows = Array.from({ length: 1600 }, (_, id) => ({ id }));
  let release;
  const secondPage = new Promise(resolve => { release = resolve; });
  let thirdPageStarted = false;
  const result = await fetchAllRows(async (from, to) => {
    if (from === 500) await secondPage;
    if (from === 1000) { thirdPageStarted = true; release(); }
    return { data: rows.slice(from, to + 1), error: null };
  });
  expect(thirdPageStarted).toBe(true);
  expect(result.data).toEqual(rows);
});

test("a failure in the parallel pages never returns a partial ledger", async () => {
  const error = new Error("Page failed");
  const result = await fetchAllRows(async (from) => from === 1000
    ? { data: null, error }
    : { data: Array.from({ length: 500 }, (_, id) => ({ id: from + id })), error: null });
  expect(result.data).toBeNull();
  expect(result.error).toBe(error);
});
