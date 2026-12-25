/*
 * Fixed-rate, fully amortizing loan with monthly payments in arrears.
 * All amounts are dollars. Rates are annual percentages (6.5 means 6.5%).
 * Inputs: price, down, rate, years, taxRate, insurance (annual), hoa, pmi
 * and extra (monthly). Outputs retain precision for display-time rounding.
 */
(() => {
  'use strict';

  const amount = value => {
    const number = Number(value);
    return Number.isFinite(number) && number > 0 ? number : 0;
  };

  // Contractual monthly principal and interest, before any extra principal.
  function payment(principal, rate, years = 30) {
    const months = Math.round(amount(years) * 12);
    const loan = amount(principal);
    if (!months || !loan) return 0;
    const r = amount(rate) / 1200;
    if (!r) return loan / months;
    // More accurate than 1 - (1 + r) ** -months at nearly zero rates.
    return loan * r / -Math.expm1(-months * Math.log1p(r));
  }

  function compute(opts = {}) {
    const price = amount(opts.price);
    const principal = Math.max(0, price - amount(opts.down));
    const years = amount(opts.years) || 30;
    const term = principal ? Math.max(1, Math.round(years * 12)) : 0;
    const rate = amount(opts.rate);
    const r = rate / 1200;
    const pi = payment(principal, rate, years);
    const tax = price * amount(opts.taxRate) / 1200;
    const insurance = amount(opts.insurance) / 12;
    const hoa = amount(opts.hoa);
    const monthlyPMI = amount(opts.pmi);
    // A very large overpayment can retire the loan in month one.
    const extra = Math.min(amount(opts.extra), Math.max(0, principal + principal * r - pi));

    // PMI is an estimate. Charge for months starting above 80% of the
    // original price. Assume cancellation after the payment reaching 80%.
    // Actual cancellation depends on the loan and servicer.
    const cutoff = price * 0.8;
    const tolerance = Math.max(1e-9, principal * Number.EPSILON * (term + 1));
    const growth = Math.log1p(r);
    const schedule = [];
    let balance = principal;
    let interest = 0;
    let pmiMonths = 0;

    for (let month = 1; month <= term && balance > 0; month++) {
      const financeCharge = balance * r;
      const pmi = balance > cutoff + tolerance ? monthlyPMI : 0;
      // The regular principal component grows by (1+r) each month.
      // Use its discounted value directly so very high rates do not
      // magnify rounding errors from repeatedly subtracting interest.
      // Each extra payment also saves interest in all following months.
      const planned = pi * Math.exp((month - 1 - term) * growth)
        + extra * Math.exp((month - 1) * growth);
      // Clear floating-point dust and never pay more principal than remains.
      const paid = month === term || balance - planned <= tolerance ? balance : planned;
      balance -= paid;
      interest += financeCharge;
      if (pmi) pmiMonths++;
      schedule.push({
        month, principal: paid, interest: financeCharge,
        pmi, balance, payment: paid + financeCharge
      });
    }

    const months = schedule.length;
    const pmi = schedule[0]?.pmi ?? 0;
    const total = pi + extra + tax + insurance + hoa + pmi;
    const baseInterest = extra && rate ? Math.max(interest, pi * term - principal) : interest;
    return {
      principal, pi, tax, insurance, hoa, pmi, extra, total, interest, months,
      interestSaved: baseInterest - interest, monthsSaved: term - months,
      schedule, pmiMonths, baseInterest
    };
  }

  globalThis.HomeLoan = Object.freeze({ compute, payment });
})();
