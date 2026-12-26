const {calc,payment,age}=require('../mortgage-calculator/refinance-model.js');
const assert=require('node:assert/strict');
const sample={amount:500000,term:30,start:'2023-12-26',asof:'2026-12-26',paid:null,balance:null,rate:6.5,quote:6,cost:3000,penalty:0,roll:false,length:'match',horizon:60};
function near(a,b,tol=.006){assert(Math.abs(a-b)<tol,a+' vs '+b)}
let m=calc(sample);
assert.equal(m.elapsed,36);
near(m.old.start,482086.21); near(m.old.pay,3160.34);near(m.offer.pay,3008.15);
near(m.old.at(1).charge,2611.30);near(m.offer.at(1).charge,2410.43);
near(m.old.last.interest,541863.99);near(m.offer.last.interest,492553.53);near(m.same.last.interest,429405.95);
near(m.regular.gross(60),12031.43);
near(m.old.at(60).balance,443283.39);near(m.offer.at(60).balance,440383.53);
near(m.same.at(60).balance,429765.03);
near(m.regular.saved,49310.46);near(m.fast.saved,112458.04);
assert.equal(Math.ceil(m.cash/m.regular.delta),20);
assert(m.regular.net(14)<0&&m.regular.net(15)>0);
const noFees=calc({...sample,cost:0});
near(noFees.regular.life,49310.46);
assert(noFees.regular.net(1)>0);
const financed=calc({...sample,roll:true,penalty:750});
near(financed.cash,750);near(financed.offer.start,485086.21);
near(financed.regular.net(0),-3750);assert(financed.regular.atExit<m.regular.atExit-750);
near(m.regular.atExit,9031.43);near(m.fast.atExit,10518.36);
near(m.regular.life,46310.46);near(m.fast.life,109458.04);
assert.equal(m.same.months,289);assert.equal(m.regular.first,15);near(m.same.last.amount,1314.21);
let reset=calc({...sample,length:360});
near(reset.regular.atExit,7880.55);near(reset.regular.life,-19575.95);assert.equal(reset.regular.loss,299);
assert.equal(reset.regular.first,16);assert.equal(reset.fast.months,35);
assert.equal(calc({...sample,quote:7}).same,null);
assert.equal(calc({...sample,quote:6.5,cost:0}).regular.first,null);
assert.equal(calc({...sample,cost:0}).regular.first,1);
assert.equal(calc({...sample,quote:0,rate:0,cost:0}).regular.first,null);
assert.equal(calc({...sample,paid:358}).old.months,2);
assert.equal(calc({...sample,balance:450000}).old.months<324,true);
assert.equal(age('2024-01-31','2024-02-29'),1);
assert.equal(age('2023-01-31','2023-02-27'),0);
assert.throws(()=>calc({...sample,paid:360})); assert.throws(()=>calc({...sample,start:'2026-12-27'}));
assert.throws(()=>calc({...sample,quote:NaN})); assert.throws(()=>calc({...sample,balance:600000}));
let n=0;
for(const rate of [0,0.001,3,6.5,10,20])for(const quote of [0,2,6,7,9.5,18])for(const length of [180,360,'match'])for(const paid of [0,36,182,359])for(const roll of [true,false])for(const cost of [0,3000,20300]){
 const x=calc({...sample,rate,quote,paid,length,roll,cost,penalty:cost/4});n++;
 for(const c of [x.regular,x.fast].filter(Boolean)){
 const a=c.plan;
 assert.equal(a.last.balance,0);assert(a.last.amount<=a.pay+.001);
 near(a.start+a.last.interest,a.last.paid,.0001);
 for(const i of [1,17,60,120,240,360,480]){
   const keep=x.old.at(i),offer=a.at(i);
   near(keep.paid+keep.balance-offer.paid-offer.balance-x.cash,c.net(i),.0001);
 }
 }
}
console.log(n,'parameter combinations and exact independent fixtures passed');
