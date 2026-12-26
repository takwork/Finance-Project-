/* Interactive conventional fixed-rate loan model. All amounts stay in the browser. */
(() => {
  'use strict';
  // The shared model expects annual insurance. The car form collects it monthly.
  function compute(state) {
    if (!car) return HomeLoan.compute(state);
    return HomeLoan.compute({...state, insurance:state.carInsurance*12, taxRate:0, hoa:0, pmi:0});
  }
  const $ = id => document.getElementById(id);
  const all = selector => [...document.querySelectorAll(selector)];
  const write = (id, text) => { $(id).textContent = text; };
  const whole = new Intl.NumberFormat('en-US', {style:'currency',currency:'USD',maximumFractionDigits:0});
  const precise = new Intl.NumberFormat('en-US', {style:'currency',currency:'USD'});
  const usd = (n, exact=false) => (exact ? precise : whole).format(n);
  const num = (n, decimals=2) => n.toLocaleString('en-US',{maximumFractionDigits:decimals});
  const monthsLabel = n => [Math.floor(n/12) ? Math.floor(n/12)+' yr' : '', n%12 ? n%12+' mo' : ''].filter(Boolean).join(' ') || '0 mo';
  const dollars = n => Math.round(n*100)/100;
  const homeDefaults = { carInsurance:0, price:500000, percent:20, down:100000, rate:6.5, years:30, taxRate:1.1, insurance:1800, hoa:0, pmi:150, extra:0, fixedCash:false, requestedCash:100000 };
  const carDefaults = {...homeDefaults, price:15000, percent:10, down:1500, requestedCash:1500,
    rate:8, years:5, carInsurance:200, insurance:0, taxRate:0, pmi:0};
  let car = false;
  let s = {...homeDefaults};
  const drafts = new Map();
  const termLabel = years => car ? (years*12)+' months' : years+' years';
  let result, baseline, undoState, targets = {};
  let chartMonth = 60;
  let grouping = 12;
  const decimals = {carInsurance:2, price:2, down:2, percent:4, rate:4, taxRate:4, insurance:2, hoa:2, pmi:2, extra:2};
  const caps = {carInsurance:1000000, price:100000000, down:100000000, percent:100, rate:100, taxRate:100, insurance:10000000, hoa:1000000, pmi:1000000, extra:100000000};
  const fields = Object.keys(decimals);
  const sliders = {price:'price',down:'percent',rate:'rate',extra:'extra'};
  const rateOf = state => state.price ? 100*state.down/state.price : 0;

  function change(key, value) {
    s[key] = value;
    if (key==='percent') s.fixedCash = false;
    if (key==='down') {
      s.fixedCash = true;
      s.requestedCash = value;
    }
    if (key==='price' || key==='percent' || key==='down') {
      if (s.fixedCash) {
        // A temporarily small price while typing must not erase the cash amount.
        s.down = Math.min(s.requestedCash, s.price);
        s.percent = rateOf(s);
      } else s.down = dollars(s.price*s.percent/100);
    }
    undoState = null;
    refresh();
  }

  function updateInput(id) {
    const field = $(id);
    field.value = num(s[id],decimals[id]);
    field.setAttribute('aria-invalid','false');
    write('error-'+id,'');
  }

  // Never replace the value or move the caret while the user is typing.
  function readInput(id, leaving=false) {
    const el = $(id);
    let raw=el.value.trim().replace(/^\$\s*/,'').replace(/\s*%$/,'');
    if (!raw && leaving) raw='0';
    const valid = /^(?:(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d*)?|\.\d+)$/.test(raw);
    const number = Number(raw.replaceAll(',',''));
    const max = id==='down' ? s.price : caps[id];
    let message = '';
    if (!valid || !Number.isFinite(number)) message = 'Enter a positive number or zero.';
    else if (number>max) message = id==='down' ? 'Down payment cannot exceed the price.' : 'Maximum value is '+num(max)+'.';
    else if ((raw.split('.')[1] || '').length>decimals[id]) message = 'Use up to '+decimals[id]+' decimal places.';
    if (message) {
      el.setAttribute('aria-invalid','true');
      write('error-'+id, message+' Showing the previous valid value.');
      return;
    }
    el.setAttribute('aria-invalid','false');
    write('error-'+id,'');
    const modeChange = !leaving && ((id==='down' && (!s.fixedCash || number!==s.requestedCash)) ||
      (id==='percent' && s.fixedCash));
    if (modeChange || (Math.abs(s[id]-number)>1e-9 && (num(s[id],decimals[id])!==el.value || !leaving))) {
      change(id,number);
    }
    if (leaving) updateInput(id);
  }

  fields.forEach(id => {
    $(id).addEventListener('focus', e=>e.target.select());
    $(id).addEventListener('input', ()=>readInput(id));
    $(id).addEventListener('blur', ()=>readInput(id,true));
    $(id).addEventListener('keydown', e=>{
      if(e.key==='Enter') {e.preventDefault(); e.target.blur();}
      if(e.key==='Escape') {updateInput(id); e.target.blur();}
    });
  });
  for(const [name,key] of Object.entries(sliders)) {
    $('slide-'+name).addEventListener('input',e=>change(key,Number(e.target.value)));
  }
  $('twenty').onclick=()=>change('percent',20);
  $('minus').onclick=()=>change('rate',Math.max(0,Number((s.rate-.125).toFixed(4))));
  $('plus').onclick=()=>change('rate',Math.min(100,Number((s.rate+.125).toFixed(4))));
  all('[name=term]').forEach(el=>el.onchange=()=>change('years',Number(el.value)));
  all('[data-extra]').forEach(el=>el.onclick=()=>change('extra',Number(el.dataset.extra)));
  $('edit-costs').onclick=()=>{
    if(car) {
      $('carInsurance').focus();
      return;
    }
    $('other').open=true;
    $('other').scrollIntoView({block:'center'});
    $('taxRate').focus({preventScroll:true});
  };
  $('reset').onclick=()=>{
    s={...(car ? carDefaults : homeDefaults)}; baseline=null; undoState=null; chartMonth=car ? 12 : 60;
    $('other').open=$('overpay').open=false;
    refresh();
  };

  function sync() {
    for (const id of fields) {
      if(document.activeElement!==$(id)) updateInput(id);
    }
    const step=car ? 20000 : 500000;
    const ceiling=Math.max(3,Math.ceil(s.price/step))*step;
    $('slide-price').max=ceiling;
    write('max-price',car ? usd(ceiling) : '$'+num(ceiling/1000000)+'M');
    $('slide-rate').max=Math.max(car ? 30 : 12,Math.ceil(s.rate));
    write('max-rate',$('slide-rate').max+'%');
    $('slide-extra').max=Math.max(2000,Math.ceil(s.extra/1000)*1000);
    for(const [name,key] of Object.entries(sliders)) {
      const rail=$('slide-'+name);
      rail.value=s[key];
      rail.style.setProperty('--fill', 100*Number(rail.value)/Number(rail.max)+'%');
      rail.setAttribute('aria-valuetext',key==='rate'||key==='percent' ? num(s[key],4)+'%' : usd(s[key]));
    }
    $('minus').disabled=s.rate<=0;
    $('plus').disabled=s.rate>=100;
    all('[name=term]').forEach(el=>el.checked=Number(el.value)===s.years);
    all('[data-extra]').forEach(el=>el.setAttribute('aria-pressed',String(Number(el.dataset.extra)===s.extra)));
    if(car)return;
    const low=result.principal>s.price*.8+1e-9;
    $('pmi').disabled=!low;
    if(!low) $('pmi').value='0';
    write('pmi-description',!low ? 'No private mortgage insurance (PMI) assumed with 20% or more down.' :
      s.pmi ? 'This example includes '+usd(s.pmi,true)+'/mo for '+result.pmiMonths+' months. Use your lender’s PMI amount. We assume approved cancellation at 80% of the original price.' :
      'No PMI included. Check whether your lender requires it with less than 20% down.');
  }

  function renderResult() {
    const r=result;
    const lines=[
      ['Principal & interest',r.pi,'#2763ee'],
      ['Property tax',r.tax,'#0ab28b'],
      [car?'Car insurance':'Home insurance',r.insurance,'#ffaf36'],
      ['HOA dues',r.hoa,'#9772ef'],
      ['Mortgage insurance (PMI)',r.pmi,'#ec6383'],
      ['Extra principal',r.extra,'#3ebae4']
    ];
    const listed=lines.filter((line,i)=> i===0 || i===2 || (!car && i===1) || line[1]>0);
    const bar=$('stack'), list=$('breakdown');
    bar.replaceChildren();
    list.replaceChildren();
    for (const [label,cost,color] of listed) {
      if(cost>0) {
        const segment=document.createElement('span');
        segment.style.background=color;
        segment.style.flexGrow=cost;
        bar.append(segment);
      }
      const row=document.createElement('div');
      const dt=document.createElement('dt'),dd=document.createElement('dd');
      const dot=document.createElement('i');
      dot.style.background=color;
      dt.append(dot,label);
      dd.textContent=usd(cost,true);
      row.append(dt,dd);
      list.append(row);
    }
    write('total',usd(r.total));
    $('total').parentNode.classList.toggle('long',r.total>=99999.5);
    $('total').title=usd(r.total,true);
    write('mini-amount',usd(r.total));
    write('caption',r.principal ? (car ? s.years*12+'-month' : s.years+'-year')+' fixed rate at '+num(s.rate,4)+'%' : 'No loan · ownership costs only');
    write('borrowed',usd(r.principal));
    write('duration',r.months ? monthsLabel(r.months) : 'Paid in full');
    write('interest',usd(r.interest));
    write('cost-total',usd(r.tax+r.insurance+r.hoa+r.pmi)+'/mo');
    write('extra-total',usd(r.extra)+'/mo');
    $('schedule-btn').disabled=!r.principal;
    $('savings').hidden=!r.extra;
    const info=r.extra ? usd(r.interestSaved)+' less interest · '+monthsLabel(r.monthsSaved)+' sooner' : '';
    write('savings',info);
    write('save-explainer',!r.principal ? 'There’s no outstanding balance to pay.' :
      r.extra<s.extra ? 'First payment capped at the remaining loan and interest.' : info || 'Choose an amount to see the savings.');
    $('compare-banner').hidden=!baseline;
    $('delta').hidden=!baseline;
    $('compare').querySelector('span').textContent=baseline?'View comparison':'Compare options';
    if(baseline){
      const a=baseline.inputs;
      const difference=r.total-baseline.result.total;
      write('a-text',usd(baseline.result.total,true)+'/mo · '+num(a.rate,4)+'% for '+termLabel(a.years)+'. Adjust inputs for option B.');
      write('delta',Math.abs(difference)<.005 ? 'Change a number to compare with A' :
        usd(Math.abs(difference),true)+(difference<0?' less':' more')+'/mo than A');
      $('delta').dataset.saving=String(difference<-.005);
      write('mini-amount',usd(r.total)+(Math.abs(difference)<.005?'':' ('+(difference<0?'−':'+')+usd(Math.abs(difference))+')'));
    }
  }

  function comparison() {
    const a=baseline.result, b=result;
    const saved=baseline.inputs;
    const diff=b.total-a.total;
    write('compare-copy',Math.abs(diff)<.005?'Both options have the same initial monthly cost. Adjust the inputs on the main screen to explore a change.':
      'Option B costs '+usd(Math.abs(diff),true)+(diff<0?' less':' more')+' per month at the start.');
    const rows=[
      ['Monthly cost',usd(a.total,true),usd(b.total,true)],
      [car?'Car price':'Home price',usd(saved.price),usd(s.price)],
      ['Down payment',usd(saved.down),usd(s.down)],
      ['Loan amount',usd(a.principal),usd(b.principal)],
      ['Interest rate',num(saved.rate,4)+'%',num(s.rate,4)+'%'],
      ['Term',termLabel(saved.years),termLabel(s.years)],
      ['Principal & interest',usd(a.pi,true),usd(b.pi,true)],
      ['Other monthly bills',usd(a.tax+a.insurance+a.pmi+a.hoa,true),usd(b.tax+b.insurance+b.pmi+b.hoa,true)],
      ['Extra principal',usd(a.extra,true),usd(b.extra,true)],
      ['Total interest',usd(a.interest),usd(b.interest)],
      ['Payoff time',monthsLabel(a.months),monthsLabel(b.months)]
    ];
    addRows('comparison',rows);
    $('comparison').showModal();
  }

  $('compare').onclick=()=>{
    if(baseline) return comparison();
    baseline={inputs:{...s},result};
    renderResult();
  };
  $('lookup').onclick=comparison;
  $('stop').onclick=()=>{baseline=null;renderResult();};
  $('restore').onclick=()=>{
    s={...baseline.inputs}; baseline=null;undoState=null;$('comparison').close();refresh();
  };
  $('keep').onclick=()=>{baseline=null;$('comparison').close();renderResult();};

  function suggestions() {
    const lower=s.rate>=.5;
    const rate=Number((s.rate+(lower?-.5:.5)).toFixed(4));
    const years=car ? (s.years>4 ? 4 : 6) : (s.years>15 ? 15 : 30);
    targets={
      rate:{...s,rate},
      term:{...s,years},
      extra:{...s,extra:Math.min(s.extra+200,100000000)}
    };
    write('rate-idea','Try a '+num(rate,4)+'% rate');
    write('term-idea','Switch to '+termLabel(years));
    write('extra-idea','Pay $200 more each month');
    for(const key of ['rate','term','extra']) {
      const alt=compute(targets[key]);
      const delta=alt.total-result.total;
      const caption=key==='extra' ?
        (s.rate ? usd(Math.max(0,result.interest-alt.interest))+' interest saved' :
          monthsLabel(result.months-alt.months)+' sooner') :
        Math.abs(delta)<.005?'Same monthly cost':usd(Math.abs(delta),true)+(delta<0?' less/mo':' more/mo');
      write(key+'-diff',caption);
    }
    $('undo-row').hidden=!undoState;
    $('extra-idea').parentElement.hidden=result.extra<s.extra || result.months<=1;
    $('change-head').closest('section').hidden=!result.principal;
  }
  all('[data-idea]').forEach(button=>{
    button.onclick=()=>{
      const key=button.dataset.idea;
      undoState={...s};
      const previous=result.total;
      s={...targets[key]};
      if(key==='extra') $('overpay').open=true;
      refresh();
      write('undo-label','Now '+usd(result.total,true)+'/mo, previously '+usd(previous,true)+'/mo.');
    };
  });
  $('undo').onclick=()=>{if(undoState){s={...undoState};undoState=null;refresh();}};

  function timeline() {
    const r=result;
    $('timeline').hidden=!r.months;
    if(!r.months) return;
    const coords=r.schedule.map(item=>[item.month/r.months*1000,159-150*item.balance/r.principal]);
    const path='M0 9'+coords.map(([x,y])=>' L'+x.toFixed(3)+' '+y.toFixed(3)).join('');
    $('curve').setAttribute('d',path);
    $('area').setAttribute('d',path+' L0 159 Z');
    $('month').max=r.months;
    $('month').value=Math.min(chartMonth,r.months);
    write('mid',monthsLabel(Math.round(r.months/2)));
    write('end',monthsLabel(r.months));
    updatePoint();
  }
  function updatePoint(){
    const n=Number($('month').value);
    const row=result.schedule[n-1];
    const balance=row?.balance ?? result.principal;
    const accrued=result.schedule.slice(0,n).reduce((sum,item)=>sum+item.interest,0);
    const x=n/result.months;
    const y=(159-150*balance/result.principal)/168;
    $('cursor').setAttribute('x1',1000*x);
    $('cursor').setAttribute('x2',1000*x);
    const marker=document.querySelector('.point');
    marker.style.left=x*100+'%';
    marker.style.top=y*100+'%';
    write('balance-label',n?'Balance after '+monthsLabel(n):'Starting balance');
    write('balance',usd(balance));
    write('paid',usd(result.principal-balance));
    write('paid-interest',usd(accrued));
    $('month').setAttribute('aria-valuetext','Month '+n+', balance '+usd(balance));
  }
  $('month').oninput=()=>{chartMonth=Number($('month').value);updatePoint();};

  function addRows(id, rows){
    const body=$(id).querySelector('tbody');
    body.replaceChildren();
    for(const row of rows){
      const tr=document.createElement('tr');
      for(const value of row){
        const td=document.createElement('td');
        td.textContent=value;
        tr.append(td);
      }
      body.append(tr);
    }
    $(id).querySelector('.table-scroll').scrollTop=0;
  }
  function showSchedule(){
    const rows=[];
    const list=result.schedule;
    for(let start=0;start<list.length;start+=grouping){
      const span=list.slice(start,start+grouping);
      const sum=field=>usd(span.reduce((a,b)=>a+b[field],0),true);
      rows.push([1+start/grouping,sum('payment'),sum('principal'),sum('interest'),usd(span.at(-1).balance,true)]);
    }
    write('period',grouping===1?'Month':'Year');
    all('[data-interval]').forEach(b=>b.setAttribute('aria-pressed', String(grouping===Number(b.dataset.interval))));
    addRows('schedule',rows);
  }
  all('[data-interval]').forEach(b=>b.onclick=()=>{grouping=Number(b.dataset.interval);showSchedule();});
  $('schedule-btn').onclick=()=>{showSchedule();$('schedule').showModal();};
  $('download').onclick=()=>{
    const headings='Month,Loan payment incl extra,Principal incl extra,Interest,End balance,';
    const rows=[headings+(car ? 'Car insurance,Monthly cost' : 'Property tax,Home insurance,HOA,PMI,Housing cost')];
    result.schedule.forEach(row=>{
      const values=[row.payment,row.principal,row.interest,row.balance];
      if(car) values.push(result.insurance,row.payment+result.insurance);
      else values.push(result.tax,result.insurance,result.hoa,row.pmi,
        row.payment+result.tax+result.insurance+result.hoa+row.pmi);
      rows.push([row.month,...values.map(v=>v.toFixed(2))].join(','));
    });
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([rows.join('\r\n')],{type:'text/csv;charset=utf-8'}));
    a.download=car ? 'car-monthly-schedule.csv' : 'mortgage-monthly-schedule.csv';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),10000);
  };
  all('[data-dismiss]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
  all('#comparison, #schedule').forEach(dialog=>dialog.onclick=e=>{
    const r=dialog.getBoundingClientRect();
    if(e.target===dialog && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)) dialog.close();
  });

  function refresh(){
    result=compute(s);
    sync();
    renderResult();
    suggestions();
    timeline();
  }
  const tabs=all('.loan-tabs [role=tab]');
  const carText={
    'loan-title':'Car loan calculator',
    'loan-intro':'Adjust the price, down payment and loan term to estimate your monthly payment and insurance.',
    'price-label':'Car price',
    'edit-costs':'Edit car insurance',
    'loan-note':'Sample fixed-rate car loan for learning only. This estimate excludes taxes, fees, fuel and maintenance. A lender’s quote may differ.',
    'schedule-note':'Principal includes extra payments. Monthly car insurance is separate from the loan payment.'
  };
  const homeText=Object.fromEntries(Object.keys(carText).map(id=>[id,$(id).textContent]));

  function selectLoan(nextCar) {
    if(car===nextCar) return;
    drafts.set(car,{s,baseline,undoState,chartMonth,grouping,
      undoLabel:$('undo-label').textContent,overpay:$('overpay').open,other:$('other').open});
    car=nextCar;
    const draft=drafts.get(car);
    s=draft?.s ?? {...(car ? carDefaults : homeDefaults)};
    baseline=draft?.baseline;
    undoState=draft?.undoState;
    chartMonth=draft?.chartMonth ?? (car ? 12 : 60);
    grouping=draft?.grouping ?? (car ? 1 : 12);
    write('undo-label',draft?.undoLabel ?? '');
    $('overpay').open=!!draft?.overpay;
    $('other').open=!!draft?.other;
    document.querySelector('.calc').classList.toggle('is-car',car);
    for(const [id,label] of Object.entries(car ? carText : homeText)) write(id,label);
    for(const id of ['other','home-method']) $(id).hidden=car;
    for(const id of ['car-cost','car-method']) $(id).hidden=!car;
    $('slide-price').step=car ? 500 : 5000;
    $('slide-price').setAttribute('aria-label',$('price-label').textContent+' in dollars');
    const terms=car ? [3,4,5,6] : [10,15,20,30];
    all('[name=term]').forEach((input,i)=>{
      input.value=terms[i];
      input.nextElementSibling.textContent=car ? terms[i]*12+' mo' : termLabel(terms[i]);
    });
    refresh();
  }

  function activateTab(tab) {
    const refinance = tab.id === 'refinance-tab';
    $('loan-panel').hidden = refinance;
    $('refinance-panel').hidden = !refinance;
    tabs.forEach(item => {
      item.setAttribute('aria-selected', String(item === tab));
      item.tabIndex = item === tab ? 0 : -1;
    });
    if (!refinance) {
      $('loan-panel').setAttribute('aria-labelledby', tab.id);
      selectLoan(tab.id === 'car-tab');
    }
  }

  tabs.forEach((tab, index) => {
    tab.onclick = () => activateTab(tab);
    tab.onkeydown = event => {
      const next = {Home:0, End:tabs.length-1, ArrowRight:index+1, ArrowLeft:index-1}[event.key];
      if (next === undefined) return;
      event.preventDefault();
      const target = tabs[(next + tabs.length) % tabs.length];
      activateTab(target);
      target.focus();
    };
  });
  refresh();
  // Direct links can open the comparison. Ordinary visits start on Home.
  if (location.hash === '#refinance') activateTab($('refinance-tab'));
})();
