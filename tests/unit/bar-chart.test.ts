import assert from "node:assert";
import { describe, it } from "node:test";
import { niceMax, yTicks, fmtAxis } from "@/components/ui/bar-chart";

describe("bar-chart helpers", () => {
  it("niceMax rounds up to 1/1.5/2/2.5/5/10 steps", () => {
    assert.strictEqual(niceMax(0), 1);
    assert.strictEqual(niceMax(0.4), 0.5);
    assert.strictEqual(niceMax(1), 1);
    assert.strictEqual(niceMax(1.2), 1.5);
    assert.strictEqual(niceMax(137), 150);
    assert.strictEqual(niceMax(210), 250);
    assert.strictEqual(niceMax(999), 1000);
    assert.strictEqual(niceMax(42000), 50000);
  });

  it("yTicks returns zero, half and max", () => {
    assert.deepStrictEqual(yTicks(137), [0, 75, 150]);
    assert.deepStrictEqual(yTicks(0), [0, 0.5, 1]);
  });

  it("fmtAxis compacts thousands", () => {
    assert.strictEqual(fmtAxis(999), "999");
    assert.strictEqual(fmtAxis(3000), "3 тыс.");
    assert.strictEqual(fmtAxis(1500), "1.5 тыс.");
    assert.strictEqual(fmtAxis(42.5), "42.5");
  });
});
