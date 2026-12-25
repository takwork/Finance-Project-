'use strict';
const assert = require('node:assert/strict');
const {readCents, split} = require('../custodial-accounts/income.js');
const examples = [
  [[0,0,0],[0,0,0]],
  [[500,850,0],[1350,0,0]],
  [[200,1000,1500],[1350,1350,0]],
  [[500,1000,2500],[1350,1350,1300]],
  [[0,0,2700.01],[1350,1350,0.01]],
  [[0,0,2699.99],[1350,1349.99,0]],
];
for (const [fields, bands] of examples)
  assert.deepEqual(split(fields.map(readCents)),bands.map(readCents));
for (const invalid of ['-1','1e4','1.001','1,00','$','not a number','1,000,000,000'])
  assert.equal(readCents(invalid),null);
for (const [input, expected] of [['',0],['$1,500.52',150052],['.05',5],['2.',200]])
  assert.equal(readCents(input),expected);
for (let cents=0; cents<=1000000; cents+=7){
  const amounts = split([cents,0,0]);
  assert.equal(amounts.reduce((a,b)=>a+b),cents);
  assert.equal(amounts[2],Math.max(cents-270000,0));
}
console.log('Investment income thresholds, examples and input checks passed.');
