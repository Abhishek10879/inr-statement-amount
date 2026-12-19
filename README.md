# inr-statement-amount

Parse a single rupee amount from an Indian bank statement or CSV export.
The result is a signed `bigint` in paise. Invalid or ambiguous input returns
`null`, so an import can flag the row for review without treating it as zero.

## Use

Copy `amount.mjs` into your project and keep the MIT license with it.
The module runs locally in Node.js and modern browsers without dependencies.

```js
import { parseINR } from "./amount.mjs";

parseINR("₹ 1,23,456.78 DR")   // -12345678n
parseINR("INR 1,234,567 CR")   // 123456700n
parseINR("(Rs. 90.5)")         // -9050n
parseINR("₹ १२.०१")           // 1201n
parseINR("0.00")               // 0n
parseINR("12,34.56")           // null
parseINR("-42 DR")             // null
```

Check `result === null` explicitly since `0n` is a valid result.
For JSON output, convert non-null results with `result.toString()`.

## Input rules

- Pass a single-line string of up to 128 UTF-16 code units. Extract the cell
  first. This module does not read files, split CSV rows, or infer column types.
- Use digits 0–9 or ०–९, optionally grouped with Indian or Western commas.
  A decimal point must have one or two digits after it. Extra precision is rejected.
- A currency prefix is optional. Supported prefixes are `₹`, `INR`, `Rs` and `Rs.`.
- Use at most one direction indicator. A leading minus, enclosing parentheses
  or a trailing `DR` means negative. A plus, trailing `CR` or no marker means
  positive. Signs can go on either side of the currency prefix.
- Check your export's debit and credit convention before using the result.

## Test

Run `node --test amount.test.mjs` with Node.js 20 or later. Tests use
synthetic examples, including every two-digit paise value across both
grouping styles. When reporting a bug, include a made-up cell and the
expected result. Keep real statements and account details private.

## License

MIT. See [LICENSE](LICENSE).
