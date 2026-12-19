import test from "node:test";
import assert from "node:assert/strict";
import { parseINR } from "./amount.mjs";

test("reads signed amounts and preserves every paisa", () => {
  for (const [cell, expected] of [
    ["0", 0n], [" 000.01 ", 1n], ["+₹9.9", 990n],
    ["INR 1,23,456.78 Dr", -12345678n], ["1,234,567.89CR", 123456789n],
    ["(Rs. 1,200)", -120000n], ["− ₹ 3.01", -301n],
    ["₹\u202f१२,३४,५६७.८९", 123456789n], ["inr\u00a0-0.01", -1n],
    ["Rs +10", 1000n], ["9007199254740993.01", 900719925474099301n]
  ]) assert.equal(parseINR(cell), expected, cell);
});

test("rejects ambiguous, malformed, and non-amount cells", () => {
  for (const cell of [
    "", " ", ".", "₹", ".04", "12.", "1.001", "1.2.3", "5e2", "12 34",
    "12,34", ",123", "123,45,678", "1,234,56,789", "1,,000", "1,000,00",
    "1.00 DR CR", "-100 DR", "(₹2 CR)", "(-50)", "+₹-2", "++5", "(1",
    "USD 12", "3/4", "Total 50", "20\n30", "10\n", "5".repeat(129),
    100, null, undefined, true, {}
  ]) assert.equal(parseINR(cell), null, String(cell));
});

test("handles both grouping styles for every two-digit paise value", () => {
  for (const locale of ["en-IN", "en-US"]) {
    const format = new Intl.NumberFormat(locale);
    for (const rupees of [0, 1, 999, 1000, 99999, 100000, 1234567, 1234567890]) {
      for (let p = 0; p < 100; p++) {
        const cell = format.format(rupees) + "." + String(p).padStart(2, "0");
        const expected = BigInt(rupees) * 100n + BigInt(p);
        assert.equal(parseINR(cell), expected, cell);
        assert.equal(parseINR(cell + " DR"), -expected, cell);
      }
    }
  }
});
