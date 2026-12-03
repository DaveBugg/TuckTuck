import assert from "node:assert";
import { describe, it } from "node:test";
import { buildDailyStats } from "@/lib/finance";

describe("buildDailyStats", () => {
  it("fills all N days with zeros when there are no operations", () => {
    const stats = buildDailyStats([], [], 5);
    assert.strictEqual(Object.keys(stats).length, 5);
    for (const s of Object.values(stats)) {
      assert.deepStrictEqual(s, { income: 0, expense: 0 });
    }
    // Ключи — ISO-даты, отсортированы по возрастанию.
    const keys = Object.keys(stats).sort();
    assert.strictEqual(
      keys[keys.length - 1],
      new Date().toISOString().slice(0, 10)
    );
  });

  it("sums income and expense into the right day only", () => {
    const today = new Date().toISOString().slice(0, 10);
    const yesterday = new Date(Date.now() - 86400_000)
      .toISOString()
      .slice(0, 10);
    const stats = buildDailyStats(
      [
        { amountBase: 100, date: today },
        { amountBase: "50", date: yesterday },
        { amountBase: 999, date: "2020-01-01" },
      ],
      [{ amountBase: 25, date: today }],
      30
    );
    assert.strictEqual(stats[today].income, 100);
    assert.strictEqual(stats[yesterday].income, 50);
    assert.strictEqual(stats[today].expense, 25);
    // Старая дата за пределами окна игнорируется, окно не раздувается.
    assert.strictEqual(Object.keys(stats).length, 30);
  });
});
