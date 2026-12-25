/** Run with node tests/mortgage.test.cjs */
'use strict';
const assert = require('node:assert/strict');
require('../mortgage-calculator/loan.js');
const { payment, compute } = HomeLoan;
const near = (a,b,tol=.00001) => assert.ok(Math.abs(a-b) <= tol, a+' differs from '+b);
const ref = {price: 500000, down: 100000, rate: 6.5, years:30,
  taxRate: 1.25, insurance: 1800, hoa:65, pmi:175};
const base = compute(ref);
near(base.pi,2528.2720939718544);
near(base.tax,520.8333333333333);
assert.equal(base.hoa,65);
assert.equal(base.insurance,150);
near(base.total,3264.1054273052);
near(base.interest,510177.9538298676);
assert.equal(base.months,360);
assert.equal(base.pmiMonths,0);
assert.equal(base.interestSaved,0);
assert.equal(base.monthsSaved,0);
const early = compute({...ref, extra:500});
assert.equal(early.months,233);
assert.equal(early.monthsSaved,127);
near(early.interestSaved,205557.14254804);
near(early.interest,304620.81128182);
near(early.total,3764.1054273052);
assert.equal(early.schedule.at(-1).balance,0);
assert.ok(early.schedule.at(-1).payment<early.pi+early.extra);
const cash=compute({...ref,down:500000,extra:7000});
assert.equal(cash.total,base.tax+base.insurance+base.hoa);
assert.equal(cash.schedule.length,0);
for(const field of ['principal','pi','pmi','interest','extra','months','monthsSaved','interestSaved','pmiMonths','baseInterest']) assert.equal(cash[field],0);
const nearlyCash=compute({...ref, down:499950,extra:500});
assert.equal(nearlyCash.months,1);
near(nearlyCash.pi+nearlyCash.extra,50+50*.065/12);
const free=compute({...ref,price:360000,down:0,rate:0,pmi:45,extra:1000});
assert.equal(free.pi,1000);
assert.equal(free.pmi,45);
assert.equal(free.pmiMonths,36);
assert.equal(free.schedule[35].pmi,45);
assert.equal(free.schedule[36].pmi,0);
assert.equal(free.months,180);
assert.equal(free.interest,0);
assert.equal(free.interestSaved,0);
assert.equal(compute({...ref,down:99999.99}).pmiMonths,1);
near(payment(150000,0,15),150000/180);
near(payment(150000,1e-10,15),150000/180);
assert.equal(payment(0,5.75,15),0);
let n=0;
for (const years of [10,15,20,25,30]) for (const rate of [0,1e-9,0.5,3.25,5.25,6,8,12,15,20]) {
  for (const down of [0,10,19.9999,20,45,97,100]) for (const extra of [0,100,550,1234.56,50900,1000000]) {
    const loan = compute({...ref, years, down:ref.price*down/100, rate, extra});
    const rows = loan.schedule;
    assert.equal(loan.months,rows.length);
    assert.equal(loan.pmiMonths,rows.filter(r=>r.pmi>0).length);
    assert.equal(loan.months+loan.monthsSaved,loan.principal ? 12*years : 0);
    near(loan.pi,payment(loan.principal,rate,years));
    near(loan.total,loan.tax+loan.hoa+loan.insurance+loan.pmi+loan.pi+loan.extra);
    near(loan.interest+loan.interestSaved,loan.baseInterest);
    near(loan.baseInterest,loan.pi*years*12-loan.principal,.001);
    near(rows.reduce((a,b)=>a+b.principal,0),loan.principal);
    if(rows.length) near(rows[0].payment,loan.pi+loan.extra);
    let balance=loan.principal;
    for (const [i,x] of rows.entries()) {
      assert.equal(x.month,i+1);
      assert.ok(x.principal>0 && x.balance>=0 && x.interest>=0);
      near(x.interest,balance*rate/1200);
      near(x.balance,balance-x.principal);
      near(x.payment,x.principal+x.interest);
      if(i<rows.length-1) near(x.payment,loan.pi+loan.extra);
      balance=x.balance;
    }
    assert.equal(balance,0);
    n++;
  }
}
console.log('Examples and '+n+' schedules passed.');
