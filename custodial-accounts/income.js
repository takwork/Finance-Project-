/* 2026 federal example for a dependent with investment income only.
   Work in integer cents. The outputs are income amounts, never tax due. */
'use strict';
(() => {
  const deduction = 135000;
  const threshold = deduction * 2;
  function readCents(value) {
    const raw = String(value).trim().replace(/^\$\s*(?=[.\d])/, '');
    if (!raw) return 0;
    if (!/^(?:(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{0,2})?|\.\d{1,2})$/.test(raw)) return null;
    const cents = Math.round(Number(raw.replaceAll(',', '')) * 100);
    return Number.isSafeInteger(cents) && cents <= 99999999999 ? cents : null;
  }
  function split(values) {
    const total = values.reduce((n, v) => n + v, 0);
    return [
      Math.min(total, deduction),
      Math.min(deduction, Math.max(0, total - deduction)),
      Math.max(0, total - threshold)
    ];
  }
  if (typeof module === 'object' && module.exports && typeof document === 'undefined') {
    module.exports = {readCents, split};
    return;
  }
  const byId = id => document.getElementById(id);
  const fields = ['interest', 'dividends', 'gains'].map(byId);
  const outputs = ['covered', 'own', 'parent-rate'].map(byId);
  const segments = document.querySelectorAll('#sheet-tax .bands i');
  const results = byId('tax-result');
  const error = byId('tax-error');
  const money = cents => (cents / 100).toLocaleString('en-US', {
    style: 'currency', currency: 'USD', minimumFractionDigits: cents % 100 ? 2 : 0
  });
  const update = () => {
    const values = fields.map(field => {
      const cents = readCents(field.value);
      field.setAttribute('aria-invalid', String(cents === null));
      return cents;
    });
    const invalid = values.includes(null);
    results.hidden = invalid;
    error.hidden = !invalid;
    error.textContent = invalid ? 'Use $0 to $999,999,999.99 with up to two decimal places. This example cannot calculate losses.' : '';
    if (invalid) return;
    const portions = split(values);
    const total = portions.reduce((sum, value) => sum + value, 0);
    byId('combined').textContent = money(total);
    portions.forEach((amount, i) => {
      outputs[i].textContent = money(amount);
      segments[i].style.width = total ? (amount / total * 100) + '%' : '0';
    });
  };
  fields.forEach(field => {
    field.addEventListener('input', update);
    field.addEventListener('focus', () => field.select());
  });
  byId('reset-tax').addEventListener('click', () => {
    fields.forEach(f => { f.value = f.defaultValue; });
    update();
  });
  update();
})();
