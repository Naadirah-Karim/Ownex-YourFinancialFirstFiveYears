//South African PAYE Calculator — 2026/2027 Tax Year
//Brackets, rebates, and thresholds from SARS Budget 2026.

// 2026/2027 Progressive Tax Brackets
// Each entry defines the upper limit of the band, the base tax already owed
// at the bottom of the band, and the marginal rate applied to income above
// the previous band's ceiling.
const TAX_BRACKETS = [
  { limit: 245100, base: 0, rate: 0.18 },  
  { limit: 383100, base: 44118, rate: 0.26 },  
  { limit: 530200, base: 79998, rate: 0.31 }, 
  { limit: 695800, base: 125599, rate: 0.36 },  
  { limit: 887000, base: 185215, rate: 0.39 },  
  { limit: 1878600, base: 259783, rate: 0.41 },  
  { limit: Infinity, base: 666339, rate: 0.45 },  
]

// 2026/2027 Rebates 
// Rebates are subtracted from the calculated tax bill (not from income).
// All individual taxpayers
const PRIMARY_REBATE = 17820 
// Taxpayers aged 65 and older 
const SECONDARY_REBATE = 9765    
// Taxpayers aged 75 and older 
const TERTIARY_REBATE = 3249    


// 2026/2027 Tax Thresholds
// Below these annual income amounts no tax is payable.
// Under 65
const TAX_FREE_THRESHOLD = 99000   
const TAX_FREE_THRESHOLD_65  = 153250 
const TAX_FREE_THRESHOLD_75  = 171300  

// 2026/2027 Medical Aid Tax Credits (per month)
// is calculated. It is NOT a deduction from taxable income.
// For the taxpayer alone (first beneficiary)
const MTC_SINGLE = 376  
// For taxpayer + one dependant (first two beneficiaries combined) 
const MTC_PLUS_ONE = 752  
// Per additional dependant beyond two 
const MTC_ADDITIONAL = 254  

// 2026/2027 TFSA Limits 
// Annual contribution limit
export const TFSA_ANNUAL_LIMIT = 36000  
// Lifetime limit   
export const TFSA_LIFETIME_LIMIT = 500000  

// RA Deduction Cap
export const RA_MAX_DEDUCTION_RATE = 0.275  
export const RA_MAX_DEDUCTION_ABS = 350000 

// Transfer Duty Scale
export const TRANSFER_DUTY_BRACKETS = [
  { ceiling: 1210000,  base: 0, rate: 0.00 },
  { ceiling: 1663800,  base: 0, rate: 0.03 },
  { ceiling: 2329300,  base: 13614, rate: 0.06 },
  { ceiling: 2994800,  base: 53544, rate: 0.08 },
  { ceiling: 13310000, base: 106784, rate: 0.11 },
  { ceiling: 30000000, base: 1241456, rate: 0.13 },
  { ceiling: Infinity, base: 3498256, rate: 0.13 },
]

/*Calculate annual income tax (before medical credits).
@param {number} annualIncome - Taxable annual income after deductions
@returns {number} - Annual tax payable before MTC
*/
export function calculateAnnualTax(annualIncome) {
  if (annualIncome <= TAX_FREE_THRESHOLD) return 0
  const bracketIndex = TAX_BRACKETS.findIndex(b => annualIncome <= b.limit)
  const bracket = TAX_BRACKETS[bracketIndex]
  const prevLimit = bracketIndex === 0 ? 0 : TAX_BRACKETS[bracketIndex - 1].limit
  const grossTax = bracket.base + (annualIncome - prevLimit) * bracket.rate
  return Math.max(0, grossTax - PRIMARY_REBATE)
}

/*@param  {number} grossMonthly          Gross monthly salary (ZAR)
@param  {number} pensionPct            Pension/RA contribution % of gross (default 7.5)
@param  {number} medicalBeneficiaries  Number of medical aid members including self (default 1)
@returns {{ takeHome, monthlyTax, effectiveRate, pensionDeduction, taxableMonthlyIncome, annualTax }}
*/

export function calculateTakeHome(
  grossMonthly,
  pensionPct = 7.5,
  medicalBeneficiaries = 1
) {
  const grossAnnual   = grossMonthly * 12
  const pensionAnnual = grossAnnual * (pensionPct / 100)
  const taxableIncome = grossAnnual - pensionAnnual

  // Monthly Medical Aid Tax Credit (2027 rates)
  const n = medicalBeneficiaries
  const mtcMonthly =
    n === 0 ? 0 :
    n === 1 ? MTC_SINGLE :
    n === 2 ? MTC_PLUS_ONE :
    MTC_PLUS_ONE + MTC_ADDITIONAL * (n - 2)
  const mtcAnnual = mtcMonthly * 12
  const annualTaxBeforeMTC = calculateAnnualTax(taxableIncome)
  const annualTax = Math.max(0, annualTaxBeforeMTC - mtcAnnual)
  const monthlyTax = annualTax / 12
  const monthlyPension = grossMonthly * (pensionPct / 100)
  const takeHome = grossMonthly - monthlyTax - monthlyPension
  const effectiveRate = grossAnnual > 0
    ? (annualTax / grossAnnual) * 100
    : 0

  return {
    takeHome:             Math.round(takeHome),
    monthlyTax:           Math.round(monthlyTax),
    effectiveRate:        Math.round(effectiveRate * 10) / 10,
    pensionDeduction:     Math.round(monthlyPension),
    taxableMonthlyIncome: Math.round(taxableIncome / 12),
    taxFreeThreshold:     TAX_FREE_THRESHOLD,
    annualTax:            Math.round(annualTax),
  }
}

//Disposable income after fixed costs and goals savings.
export function calculateDisposable(takeHome, fixedCosts, goalsSavings) {
  return Math.max(0, takeHome - fixedCosts - goalsSavings)
}


//Debt-to-income ratio as a percentage.
export function debtToIncome(totalMonthlyDebt, grossMonthly) {
  if (!grossMonthly) return 0
  return Math.round((totalMonthlyDebt / grossMonthly) * 100 * 10) / 10
}


//Savings rate as a percentage of take-home.
export function savingsRate(goalsSavings, takeHome) {
  if (!takeHome) return 0
  return Math.round((goalsSavings / takeHome) * 100 * 10) / 10
}


//Determine the user's marginal tax bracket label.
export function getMarginalBracket(annualIncome) {
  const idx     = TAX_BRACKETS.findIndex(b => annualIncome <= b.limit)
  const bracket = TAX_BRACKETS[idx]
  const floor   = idx === 0 ? 0 : TAX_BRACKETS[idx - 1].limit
  return {
    rate:    bracket.rate * 100,
    floor,
    ceiling: bracket.limit === Infinity ? null : bracket.limit,
  }
}

//Calculates SARS transfer duty on a property purchase.
export function calcTransferDuty(price) {
  if (price <= 1210000)  return 0
  if (price <= 1663800)  return (price - 1210000)  * 0.03
  if (price <= 2329300)  return 13614  + (price - 1663800)  * 0.06
  if (price <= 2994800)  return 53544  + (price - 2329300)  * 0.08
  if (price <= 13310000) return 106784 + (price - 2994800)  * 0.11
  return 1241456 + (price - 13310000) * 0.13
}

