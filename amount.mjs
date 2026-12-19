// An ungrouped integer, or valid Western or Indian comma groups.
const whole = /^(?:[0-9]+|[0-9]{1,3}(?:,[0-9]{3})+|[0-9]{1,2}(?:,[0-9]{2})+,[0-9]{3})$/;
const cell = /^([+-])? *(?:₹|INR|Rs\.?)? *([+-])? *([0-9,]+)(?:\.([0-9]{1,2}))? *(CR|DR)?$/i;

/**
 * Read one INR amount cell as signed bigint paise. Invalid cells return null.
 * CR is positive and DR is negative. No floating point conversion or rounding.
 * @param {string} value
 * @returns {bigint|null}
 */
export function parseINR(value) {
  if (typeof value !== "string" || value.length > 128) return null;
  if (/[\r\n\u2028\u2029]/.test(value)) return null;

  let text = value.replace(/[\t\u00a0\u202f]/g, " ").trim()
    .replace(/\u2212/g, "-")
    .replace(/[०-९]/g, digit => String(digit.charCodeAt(0) - 0x0966));

  const brackets = text.startsWith("(") && text.endsWith(")");
  if (brackets) text = text.slice(1, -1).trim();

  const match = cell.exec(text);
  if (!match) return null;
  const [, before, after, rupees, fraction = "", marker] = match;
  if (!whole.test(rupees)) return null;

  // Reject duplicate signs, even if they point in the same direction.
  if ([brackets, before, after, marker].filter(Boolean).length > 1) return null;
  const negative = brackets || (before || after) === "-" || marker?.toUpperCase() === "DR";
  const paise = BigInt(rupees.replace(/,/g, "")) * 100n + BigInt(fraction.padEnd(2, "0"));
  return negative ? -paise : paise;
}
