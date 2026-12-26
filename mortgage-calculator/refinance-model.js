/* Fixed-rate, level monthly amortization. All amounts are nominal USD.
   Keep floating-point precision until display. No network or storage. */
(function(root){
  "use strict";
  const EPS = 0.000001;
  function payment(p,rate,n){
    const r=rate/1200;
    return r===0 ? p/n : p*r / -Math.expm1(-n*Math.log1p(r));
  }
  function schedule(balance,rate,pay,limit){
    const rows=[{month:0,balance,interest:0,principal:0,paid:0,charge:0,amount:0}];
    let interest=0,paid=0;const start=balance;
    for(let i=1;i<=limit && balance>EPS;i++){
      const charge=balance*rate/1200;
      const amount=i===limit?balance+charge:Math.min(pay,balance+charge);
      if(amount<=charge) throw Error('The scheduled payment does not reduce this balance.');
      balance=Math.max(0,balance-(amount-charge));
      if(balance<EPS)balance=0;
      interest+=charge;
      paid+=amount;
      rows.push({month:i,balance,interest,paid,principal:start-balance,charge,amount});
    }
    return {start,rate,pay,months:rows.length-1,rows,last:rows.at(-1),at(m){return rows[Math.min(m,rows.length-1)]}};
  }
  function readDate(s){
    if(!/^\d{4}-\d\d-\d\d$/.test(s))throw Error('Enter a valid loan start date and comparison date.');
    const [y,m,d]=s.split('-').map(Number);
    if(y<1900 || y>2199 || m<1||m>12||d<1||d>new Date(y,m,0).getDate())throw Error('Use valid dates between 1900 and 2199.');
    return [y,m,d];
  }
  function age(start,now){
    const [y,m,d]=readDate(start),[Y,M,D]=readDate(now);
    if(now<start)throw Error('The loan start date must be on or before the comparison date.');
    return (Y-y)*12+M-m-Number(D<Math.min(d,new Date(Y,M,0).getDate()));
  }
  function check(a,min,max,name,whole=false){
    if(!Number.isFinite(a)||a<min||a>max||(whole&&!Number.isInteger(a)))throw Error('Enter '+name+' between '+min+' and '+max+(whole?' in whole numbers.':'.'));
  }
  const moneySign=x=>Math.abs(x)<.005?0:Math.sign(x);
  function calc(v){
    check(v.amount,1,1e8,'the original amount');
    check(v.term,1,40,'the original term in years',true);
    [v.rate,v.quote].forEach(n=>check(n,0,30,'the annual rate'));
    check(v.cost,0,1e7,'closing costs');check(v.penalty,0,1e7,'the current loan penalty');
    const guessed=age(v.start,v.asof);
    const elapsed=v.paid===null?guessed:v.paid;
    if(elapsed>=v.term*12)throw Error('This mortgage would already be paid off. Check your start date, payment count or original term.');
    check(elapsed,0,v.term*12-1,'the number of payments already made',true);
    const pmt=payment(v.amount,v.rate,v.term*12);
    const orig=schedule(v.amount,v.rate,pmt,v.term*12);
    const book=orig.at(elapsed);
    let balance=book.balance;
    if(v.balance!==null && v.balance!==undefined){
      check(v.balance,.01,1e8,'the statement balance');
      if(v.balance>book.balance+0.01)throw Error('That balance is above the scheduled balance. Check your payment count. This model supports regular payments or extra principal, without missed payments.');
      if(Math.abs(v.balance-book.balance)>.005)balance=v.balance;
    }
    const old=schedule(balance,v.rate,pmt,v.term*12-elapsed);
    const length=v.length==='match'?old.months:Number(v.length);
    check(length,1,480,'the new term in months',true);
    const fees=v.cost+v.penalty, financed=v.roll?v.cost:0, cash=fees-financed;
    const principal=balance+financed;
    const minimum=payment(principal,v.quote,length);
    const offer=schedule(principal,v.quote,minimum,length);
    const same=minimum<=pmt+EPS?schedule(principal,v.quote,Math.max(pmt,minimum),length):null;
    const max=Math.max(old.months,offer.months);
    const horizon=v.horizon==='end'?max:Number(v.horizon);
    check(horizon,1,480,'the time to sale or next refinance in months',true);
    const horizonLabel=Math.min(horizon,max);
    function compare(plan){
      const net=m=>old.at(m).interest-plan.at(m).interest-fees;
      const gross=m=>old.at(m).interest-plan.at(m).interest;
      const end=Math.max(plan.months,old.months);
      const series=Array.from({length:max+1},(_,i)=>net(i));
      let first=null,loss=null,positive=null;
      for(let i=1;i<=end;i++){
        const d=moneySign(net(i));
        if(first===null && d>=0 && (fees>0||d>0)) first=i;
        if(positive===null&&d>0)positive=i;
        if(first!==null&&loss===null&&i>first&&d<0)loss=i;
      }
      return {plan,series,net,gross,end,first,loss,positive,
        delta:pmt-plan.pay,months:old.months-plan.months,atExit:net(horizon),life:net(end),saved:gross(end)};
    }
    return {v,guessed,elapsed,orig,book,old,fees,cash,financed,offer,same,max,horizon,horizonLabel,
      regular:compare(offer),fast:same?compare(same):null};
  }
  const api={payment,schedule,age,calc,moneySign};
  if(typeof module!=='undefined'&&module.exports) module.exports=api;
  else root.Refi=api;
})(globalThis);
