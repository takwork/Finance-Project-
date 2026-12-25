'use strict';
(() => {
  const byId = id => document.getElementById(id);
  const all = selector => [...document.querySelectorAll(selector)];

  // Each guide tile and the FAQ shortcut share the same native detail sheets.
  for (const opener of all('[data-open]')) {
    const sheet = byId('sheet-' + opener.dataset.open);
    opener.setAttribute('aria-haspopup', 'dialog');
    opener.setAttribute('aria-controls', sheet.id);
    opener.addEventListener('click', () => {
      sheet.showModal();
      sheet.scrollTop = 0;
    });
  }
  for (const sheet of all('dialog[id^=sheet-]')) {
    sheet.querySelector('.close').addEventListener('click', () => sheet.close());
    sheet.addEventListener('click', event => {
      if (event.target !== sheet) return;
      const {top,bottom,left,right} = sheet.getBoundingClientRect();
      const {clientX:x,clientY:y} = event;
      if (x < left || x > right || y < top || y > bottom) sheet.close();
    });
  }

  const questions = all('#questions > details');
  const toggle = byId('expand');
  const allOpen = () => questions.every(q => q.open);
  const labels = () => { toggle.textContent = allOpen() ? 'Collapse all' : 'Expand all'; };
  toggle.addEventListener('click', () => {
    const open = !allOpen();
    questions.forEach(q => {q.open = open;});
    labels();
  });
  questions.forEach(q => q.addEventListener('toggle', labels));

  function choices(attribute, update) {
    const controls = all('[data-' + attribute + ']');
    controls.forEach(control => control.addEventListener('click', () => {
      controls.forEach(c => c.setAttribute('aria-pressed', String(c === control)));
      update(control.dataset[attribute]);
    }));
  }

  let birth = 2009;
  let age = 18;
  function updateBirthday() {
    const suffix = age === 21 ? 'st' : 'th';
    byId('when').textContent = age + suffix + ' birthday in ' + (birth + age);
  }
  choices('year', value => {birth = Number(value); updateBirthday();});
  choices('age', value => {age = Number(value); updateBirthday();});

  // Both gift examples have the same fair market value on the date of the gift.
  // The slider only models sales at or above that value.
  const usd = new Intl.NumberFormat('en-US', {
    style: 'currency', currency: 'USD', maximumFractionDigits: 0
  }).format;
  const sale = byId('sale');
  let gift = 'cash';
  function updateGift() {
    const proceeds = Number(sale.value);
    const cost = gift === 'cash' ? 19000 : 10000;
    const gain = proceeds - cost;
    byId('cost-note').textContent = gift === 'cash'
      ? 'You give $19,000 in cash. The custodian invests all of it, so the shares cost $19,000.'
      : 'You paid $10,000 for shares worth $19,000 on gift day. Your child generally keeps your $10,000 cost basis.';
    byId('sale-label').textContent = usd(proceeds);
    sale.setAttribute('aria-valuetext', usd(proceeds));
    byId('cost-part').style.width = (100 * cost / proceeds) + '%';
    byId('basis').textContent = usd(cost);
    byId('profit').textContent = usd(gain);
    byId('gain-total').textContent = usd(gain) + ' gain';
    byId('math').textContent = usd(proceeds) + ' sale − ' + usd(cost) + ' cost basis';
  }
  choices('gift', selected => {gift = selected; updateGift();});
  sale.addEventListener('input', updateGift);
  updateGift();

  const steps = all('.steps input');
  const progress = document.querySelector('progress');
  const reset = byId('clear');
  function countSteps() {
    const done = steps.filter(step => step.checked).length;
    byId('completed').textContent = done + ' of ' + steps.length + ' steps done';
    progress.value = done;
    reset.disabled = done === 0;
  }
  steps.forEach(step => step.addEventListener('change', countSteps));
  reset.addEventListener('click', () => {
    steps.forEach(step => {step.checked = false;});
    countSteps();
    steps[0].focus();
  });
  countSteps();
})();
