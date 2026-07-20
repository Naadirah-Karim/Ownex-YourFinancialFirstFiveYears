// Function for South African Rand (ZAR) currency formatting
// @param {number} amount
// @returns {string}

export function formatZAR(amount) {
  return new Intl.NumberFormat("en-ZA", {
    style: "currency",
    currency: "ZAR",
    minimumFractionDigits: 0,
  }).format(amount)
}
