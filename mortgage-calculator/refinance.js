(() => {
'use strict';
// Isolate the editor, output, and animated summary from the purchase calculator.
const panel = document.getElementById('refinance-panel');
// Older browsers leave the declarative shadow template in the light DOM.
if (!panel.shadowRoot) {
 const template = panel.querySelector('template');
 panel.attachShadow({mode:'open'}).append(template.content);
 template.remove();
}
const root = panel.shadowRoot;
const $ = id => root.getElementById(id);
const qa = selector => Array.from(root.querySelectorAll(selector));
const icons={
 down:'M5 9l7 7 7-7',
 compare:'M3 4h7v16H3zM14 4h7v16h-7z',
 chart:'M3 3v18h18M6 15l4-5 4 2 6-8',
 undo:'M3 5v6h6M3.4 10A9 9 0 1 1 5 18',
 play:'M7 4l12 8-12 8z',x:'M6 6l12 12M6 18 18 6',
 tune:'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 receipt:'M5 3h14v18l-3-2-4 2-4-2-3 2zM9 8h6M9 12h4',
 file:'M5 3h9l5 5v13H5zM14 3v6h5M9 14l2 2 4-4',
 calendar:'M3 5h18v16H3zM3 10h18M7 3v4M17 3v4M8 15h3',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v5l4 2',
 check:'M4 12l5 5L20 6',
 bolt:'M13 2 4 14h7l-1 8 10-12h-8Z'
};
function icon(name){return '<svg viewBox="0 0 24 24" fill="'+(name==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[name]+'"/></svg>'}
qa('[data-icon]').forEach(n=>n.innerHTML=icon(n.dataset.icon));
const USD=[0,2].map(k=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',minimumFractionDigits:k,maximumFractionDigits:k}));
const money=(v,c=false)=>USD[c?1:0].format(Math.abs(v)<(c ? .005 : .50)?0:v);
const exact=v=>money(v,true), fmt=v=>money(v,cents), pct=r=>Number(r.toFixed(5))+'%';
const pos=n=>Refi.moneySign(n),abs=Math.abs, round=n=>Math.round(n*100)/100;
const span=m=>[m>=12?Math.floor(m/12)+' yr':'',m%12?m%12+' mo':''].filter(Boolean).join(' ')||'0 mo';
const period=n=>[n>=12?Math.floor(n/12)+(Math.floor(n/12)===1?' year':' years'):'',n%12?n%12+(n%12===1?' month':' months'):''].filter(Boolean).join(' ')||'0 months';
const exitText=m=>m.v.horizon==='end'||m.horizon>=m.max?'at payoff':'in '+period(m.horizon);
const month=(v,n)=>{const [y,k]=v.asof.split('-').map(Number);return new Date(y,k-1+n,1).toLocaleDateString('en-US',{month:'short',year:'numeric'})};
const shortDate=(v,n)=>month(v,n);
const signed=(n,prec=false)=>(pos(n)>0?'+':'')+money(n,prec);
const cashText=(n,prec=true)=>pos(n)===0?'break even':money(abs(n),prec)+(n>=0?' ahead':' behind');
function firstText(m,p){
 if(p.first!==null)return m.fees===0&&p.first===1?'First payment':'Month '+p.first;
 return pos(p.life)===0&&m.fees===0?'No gain':'Never';
}
function warning(m,p){
 if(p.loss)return 'The initial benefit disappears in month '+p.loss+' ('+month(m.v,p.loss)+').';
 if(p.months<0&&pos(p.life)<0)return 'Extending the term costs '+exact(-p.life)+' more if you keep the loan to payoff.';
 return '';
}
function iso(d){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
let state=null,cents=false,mode='compare',plan='minimum',endMode=false,timer=null;
const currency=['amount','cost','penalty','balance'];
const stringCash=n=>n.toLocaleString('en-US',{maximumFractionDigits:2});
function raw(id){
 const str=$(id).value.trim();
 if(!str)return ['balance','paid'].includes(id)?null:NaN;
 if(currency.includes(id)){
 if(!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{0,2})?$/.test(str))throw Error('Use positive dollar amounts with at most two decimal places.');
 return Number(str.replaceAll(',',''));
 }
 return Number(str);
}
function readValues(){
 const v={};for (const id of ['amount','rate','term','quote','cost','penalty','balance','paid'])v[id]=raw(id);
 Object.assign(v,{start:$('start').value,asof:$('asof').value,roll:$('roll').checked,length:$('length').value==='custom'?raw('custom'):$('length').value,horizon:endMode?'end':+$('horizon').value});
 return v;
}
function reset(){
 stopGraph();endMode=false;
 const now=new Date(),start=new Date(now.getFullYear()-3,now.getMonth(),Math.min(now.getDate(),new Date(now.getFullYear()-3,now.getMonth()+1,0).getDate()));
 const x={amount:'500,000',start:iso(start),asof:iso(now),term:30,rate:'6.50',quote:'6.00',length:'match',cost:'3,000',penalty:0,paid:'',balance:'',custom:324};
 for(const [id,n] of Object.entries(x))$(id).value=n;
 $('horizon').max=360;$('horizon').value=60;$('roll').checked=false;$('allYears').checked=false;$('adjust').open=false;
 $('sample').textContent='Example';plan='minimum';render();
}
function mark(){ $('sample').textContent='Your inputs'; }
function errorUI(e){
 state=null;$('out').hidden=true;$('empty').hidden=false;$('empty').querySelector('p').textContent=e.message;
 $('error').hidden=false;$('error').textContent=e.message;
 $('outstanding').textContent='Check the dates, rates and amounts.';$('loanRecap').textContent='Review loan inputs';$('drop').textContent='';$('hLabel').textContent='';
 for(const id of ['costCopy','penaltyCopy','timeCopy','armNote'])$(id).textContent='';
 for(const id of ['play'])$(id).disabled=true;
}
function render(){
 $('customWrap').hidden=$('length').value!=='custom';
 stopGraph();
 try{
 const v=readValues();let x=Refi.calc(v);
 if(!endMode&&x.horizon>x.max){v.horizon=x.max;x=Refi.calc(v)}
 state=x;
 }catch(e){errorUI(e);return}
 const m=state,{old,offer,v,regular:r}=m;
 $('out').hidden=false;$('empty').hidden=true;$('error').hidden=true;
 for(const id of ['play'])$(id).disabled=false;
 $('outstanding').innerHTML='<span>'+m.elapsed+' payments made</span><b>'+exact(old.start)+' left</b>';
 $('paid').placeholder=String(m.guessed);
 $('horizon').max=m.max;$('horizon').value=m.horizonLabel;
 $('hLabel').textContent=endMode?'Payoff':span(m.horizon);
 $('horizon').setAttribute('aria-valuetext',period(m.horizon));
 $('length').options[0].textContent='Same end date';
 const drop=v.rate-v.quote;
 $('drop').textContent=drop===0?'No rate change':(drop>0?'−':'+')+abs(drop).toFixed(3).replace(/0$/,'')+' pts';
 $('drop').className=drop>=0?'good':'bad';
 const options=[...[12,24,60,120].filter(n=>n<m.max).map(n=>[n,n/12+' yr']),['end','Payoff']];
 if($('hints').dataset.range!==String(m.max)){
 $('hints').innerHTML=options.map(([n,label])=>'<button type="button" data-h="'+n+'">'+label+'</button>').join('');
 $('hints').dataset.range=m.max;
 }
 qa('[data-h]').forEach(b=>b.setAttribute('aria-pressed',String(endMode?b.dataset.h==='end':(+b.dataset.h===m.horizon||(b.dataset.h==='end'&&m.horizon===m.max)))));
 $('resetTerm').textContent=v.length==='match'?'Restart at 30 years':'Match payoff date';
 $('zero').classList.toggle('selected',m.fees===0);$('fees').classList.toggle('selected',v.cost===3000&&v.penalty===0&&!v.roll);
 if(!m.fast)plan='minimum';
 $('results').dataset.plan=plan;
 qa('[data-plan]').forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.plan===plan));b.disabled=b.dataset.plan==='same'&&!m.fast});
 simple(m);
 $('comparison').innerHTML=table(m);
 $('mathDetail').innerHTML=math(m);$('verdict').innerHTML=verdict(m);
 $('costCopy').textContent=exact(v.cost)+' in closing costs '+(v.roll&&v.cost?'is added to your loan.':'is included in the comparison.');
 $('penaltyCopy').textContent='Your estimate includes '+exact(v.penalty)+' for paying off the old loan. Confirm it on a written payoff quote.';
 $('timeCopy').textContent='At '+period(m.horizon)+', the new minimum leaves you '+(pos(r.atExit)===0?'even.':cashText(r.atExit)+'.');
 $('armNote').textContent=m.horizon<=84?'Your selected horizon falls within the first seven years. Compare upfront costs and interest over that same period.':m.horizon<=120?'Your horizon extends past year seven. A 7/1 ARM could reset before your planned exit.':'Your horizon extends past both fixed periods. Compare payments after a reset, including a worst-case quote.';
}
// The same payment choice drives the headline, short table and timeline.
function currentPlan(m){return plan==='same'&&m.fast?m.fast:m.regular}
function simple(m){
 const r=currentPlan(m),a=m.old,b=r.plan,fast=m.fast,h=m.horizonLabel;
 const sign=pos(r.atExit),till=h===m.max;
 const name=sign>0?'Net savings':sign<0?'Extra cost':'Difference';
 $('netLabel').textContent=name+(till?' at':' over');
 const periods=[6,12,24,36,60,84,120,180,240,360].filter(n=>n<m.max);
 if(!till&&!periods.includes(h))periods.push(h);
 const options=periods.sort((a,b)=>a-b).map(n=>[n,period(n)]).concat([['end','payoff'],['other','Custom…']]);
 const choices=options.map(([n,txt])=>'<option value="'+n+'">'+txt+'</option>').join('');
 if(choices!==$('when').innerHTML)$('when').innerHTML=choices;
 $('when').closest('.timeLabel').classList.toggle('longTime',!till&&period(h).length>8);
 if(!CSS.supports('field-sizing','content'))$('when').style.width=((till?6:period(h).length)*.53+1.6)+'em';
 $('when').value=till?'end':String(h);
 $('when').setAttribute('aria-label','Time before sale or next refinance, '+(till?'payoff':period(h)));
 $('net').textContent=money(abs(r.atExit),cents||abs(r.atExit)<100&&sign!==0);
 $('net').className=($('net').textContent.length>12?'wide ':'')+(sign<0?'negative ':'')+($('net').textContent.length>8?'smaller':'');
 const fee=m.fees?'After '+money(m.fees,m.fees%1!==0)+' in fees':'No fees';
 const recovery=r.first?(m.fees?'Break even in month '+r.first:r.first===1?'Savings start immediately':'Savings start in month '+r.first):sign===0?'No net savings':'No break-even';
 $('payback').textContent=fee+' · '+recovery;
 const warn=r.loss?'At the new minimum, savings disappear in month '+r.loss+'. '+(pos(r.life)<0?'You pay '+money(-r.life)+' more by payoff.':''):r.months<0&&pos(r.life)<0?'The longer term costs '+money(-r.life)+' more by payoff.':'';
 $('caution').hidden=!warn;$('caution').textContent=warn;
 const sample=$('sample').textContent==='Example'?'Example · ':'';
 $('loanRecap').textContent=sample+money(a.start)+' left · '+span(a.months)+' remaining';
 const row=(name,x,y)=>'<tr><th scope="row">'+name+'</th><td>'+x+'</td><td>'+y+'</td></tr>';
 $('comparePane').innerHTML='<table aria-label="Monthly principal and interest comparison"><thead><tr><th scope="col"><span class="sr">Measure</span></th><th scope="col">Current <b>'+pct(a.rate)+'</b></th><th scope="col">Refinance <b>'+pct(b.rate)+'</b></th></tr></thead><tbody>'+
  row('Monthly payment',fmt(a.pay),fmt(b.pay))+
  row('Next month’s interest',fmt(a.at(1).charge),fmt(b.at(1).charge))+
  row('Time to payoff',span(a.months),span(b.months))+'</tbody></table>';
 $('stay').checked=plan==='same';$('stay').disabled=!fast;
 $('stayLabel').textContent=fast?'Keep my current payment':'Current payment is too low';
 let msg;
 if(!fast)msg='Your current payment is '+exact(-r.delta)+' below the new monthly minimum.';
 else if(pos(m.regular.delta)===0)msg='The new monthly payment already matches yours.';
 else {
  const time=fast.months>0?'Finish '+period(fast.months)+' earlier':fast.months<0?'Finish '+period(-fast.months)+' later':'Finish in the same month';
  const gain=pos(fast.saved)>0?'save '+fmt(fast.saved)+' in lifetime interest':pos(fast.saved)<0?'pay '+fmt(-fast.saved)+' more interest':'pay the same interest';
  msg=time+' and '+gain+' before fees.';
 }
 $('benefit').textContent=msg;
 $('stay').closest('.strategy').classList.toggle('on',plan==='same');
 const timeline=mode==='timeline';
 $('comparePane').hidden=timeline;$('explore').hidden=!timeline;
 $('layoutIcon').innerHTML=icon(timeline?'compare':'chart');
 $('layoutName').textContent=timeline?'Compare loans':'View timeline';
 if(timeline){
  $('sTime').max=m.max;$('sTime').value=h;
  $('sTimeValue').textContent=span(h);
  $('sTime').setAttribute('aria-valuetext',period(h));
  plot(m,h);
 }
}
function table(m){
 const {old:o,offer:n,same:s,regular:r,fast:f,horizon:h,v}=m;
 const row=(name,a,b,c,cl='')=>'<tr class="'+cl+'"><th scope="row">'+name+'</th><td>'+a+'</td><td>'+b+'</td><td>'+(s?c:'—')+'</td></tr>';
 const diff=(d)=>'<span class="'+(pos(d)<0?'bad':pos(d)>0?'good':'')+'">'+signed(d,cents)+'</span>';
 const finish=a=>shortDate(v,a.months);
 return '<table><caption class="sr">Remaining mortgage costs in dollars</caption><thead><tr><th scope="col">Loan comparison</th><th scope="col">Current loan</th><th scope="col">Refinance<small>New minimum</small></th><th scope="col">Refinance<small>Same payment</small></th></tr></thead><tbody>'+
 row('Fixed rate',pct(o.rate),pct(n.rate),pct(n.rate))+
 row('Loan balance',fmt(o.start),fmt(n.start),fmt(n.start))+
 row('Next month’s interest',exact(o.at(1).charge),exact(n.at(1).charge),exact(n.at(1).charge),'accent')+
 row('Monthly payment <small>Principal + interest</small>',exact(o.pay),exact(n.pay),exact(o.pay))+
 row('Interest over '+span(h),fmt(o.at(h).interest),fmt(n.at(h).interest),s&&fmt(s.at(h).interest))+
 row('Net savings '+exitText(m),'Baseline',diff(r.atExit),s&&diff(f.atExit),'accent')+
 row('Time to payoff',span(o.months),span(n.months),s&&span(s.months))+
 row('Final payment date',finish(o),finish(n),s&&finish(s))+
 row('Total future interest',fmt(o.last.interest),fmt(n.last.interest),s&&fmt(s.last.interest))+
 row('Net savings at payoff','Baseline',diff(r.life),s&&diff(f.life),'total')+'</tbody></table>';
}
function math(m){
 const {old:o,regular:r,fast:f,offer:n,horizon:h,v}=m;
 const maxCosts=Math.floor((r.gross(h)-v.penalty+1e-7)*100)/100;
 const feeLimit=v.roll?'':maxCosts>=0?'<p>With the same rate and term, you could pay up to <b>'+exact(maxCosts)+'</b> in cash closing costs and still break even by your planned exit. This allows for the '+exact(v.penalty)+' penalty.</p>':'<p>Even without closing costs, the new minimum would cost more by your planned exit.</p>';
 const netCash=r.delta>0.005&&m.cash>0?Math.ceil(m.cash/r.delta):null;
 const explain=!m.cash?'No upfront cash is assumed. Any financed costs still count.':!netCash?'The new payment offers no monthly cash relief.':netCash>Math.min(o.months,n.months)?'A simple payment comparison would extend past one of the loans.':'At the regular payment difference, it takes about '+netCash+' months to recover '+exact(m.cash)+' in upfront cash. This shortcut ignores changes in loan balances and any financed costs.';
 const line=(k,val)=>'<div><span>'+k+'</span><b>'+val+'</b></div>';
 return '<p>New minimum compared with the current loan over '+period(h)+'.</p><div class="mathlist">'+
 line('Current loan interest',exact(o.at(h).interest))+line('New loan interest',exact(n.at(h).interest))+line('Interest saved',signed(r.gross(h),true))+line('Closing costs'+(v.roll?' · financed':''),exact(v.cost))+line('Old loan payoff penalty',exact(v.penalty))+line('Net savings after fees',signed(r.atExit,true))+'</div>'+
 feeLimit+'<h3>Where does the difference go?</h3><div class="mathlist">'+
 line('Monthly payment reduction',signed(r.delta,true))+line('Cash retained by exit, after upfront costs',signed(o.at(h).paid-n.at(h).paid-m.cash,true))+line('Current balance at exit',exact(o.at(h).balance))+line('Refinanced balance at exit',exact(n.at(h).balance))+line('Balance advantage',signed(o.at(h).balance-n.at(h).balance,true))+'</div><p>'+explain+'</p>'+
 '<p>The interest comparison counts the lower or higher balance you would need to pay off. With the new minimum, interest savings '+(r.first?(m.fees?'cover the fees by payment '+r.first+'.':'start in month '+r.first+'.'):'do not exceed fees during the term.')+' '+warning(m,r)+'</p>'+
 (f?'<p>Keeping your payment gives '+signed(f.atExit,true)+' net at the chosen date and '+signed(f.life,true)+' at payoff. Interest break-even is '+firstText(m,f).toLowerCase()+'.</p>':'')+
 '<button class="outline" id="downloadCSV">Download monthly comparison</button>';
}
function verdict(m){
 const {regular:r,old:o,offer:n,fast:f,horizon:h,v}=m,win=pos(r.atExit),t=exitText(m);
 const pick=f&&pos(f.atExit)>0&&pos(f.atExit-r.atExit)>0;
 const head=win>0?'Refinancing costs less '+(t==='at payoff'?t:'over '+period(h))+'.':win===0?'The new minimum breaks even '+t+'.':pick?'Only the same-payment plan comes out ahead '+t+'.':'The current loan costs less '+(t==='at payoff'?t:'over '+period(h))+'.';
 const next=win>0?(pick?'If the payment fits your budget, keep paying '+exact(o.pay)+' and direct the extra money to principal.':'Request a written quote for the same term and compare fees.'):win===0?'Look for a lower rate or smaller fee before switching.':pick?'Consider the offer only if you can keep paying the current amount.':m.fees>0?'Consider keeping your current loan or negotiating lower fees.':'Consider keeping your current loan or asking for a better rate.';
 const recovery=win<0&&r.first&&r.first>h&&m.fees>0?' You would need to keep this loan for '+period(r.first)+' to recover the fees at the new minimum.':'';
 const change=r.delta>0?'drops by ':'rises by ';
 const perm='At the new minimum, '+(pos(r.gross(h))===0?'interest is unchanged':(pos(r.gross(h))>0?'you avoid ':'you pay an extra ')+exact(abs(r.gross(h)))+' in interest')+'. After '+exact(m.fees)+' in costs, '+(win===0?'the two costs match.':'you are <b>'+cashText(r.atExit)+'</b>.');
 const dt=pos(r.delta)!==0?' Your monthly payment '+change+exact(abs(r.delta))+'.':' The monthly payment stays the same.';
 const advantage=f&&pos(f.atExit-r.atExit)>0?' Keeping the old payment instead leaves you <b>'+(pos(f.atExit)===0?'even':cashText(f.atExit))+'</b> by this date.':'';
 return '<span class="eyebrow">Your result · '+period(h)+'</span><h2>'+head+'</h2><p>'+perm+dt+advantage+recovery+'</p>'+
 '<p><b>What to do next</b> · '+(win>0&&r.delta<0?'Check whether the higher monthly payment fits your budget.':next)+' '+(r.months<0?'The new term adds '+period(-r.months)+'. ':'')+warning(m,r)+(r.loss?' Full-term net savings are '+signed(r.life,true)+'.':'')+'</p>';
}

function stopGraph(){
 if(timer!==null)cancelAnimationFrame(timer);
 timer=null;$('graphPlayLabel').textContent='Play';
}
function plot(m,t){
 const r=currentPlan(m),h=m.horizonLabel;
 const end=$('allYears').checked?m.max:Math.min(m.max,Math.max(12,Math.ceil(h*1.2/6)*6));
 const small=window.matchMedia('(max-width:620px)').matches,w=small?342:700,H=small?213:246,L=small?58:80,R=w-13,B=H-30,T=25;
 const values=[0,...r.series.slice(0,end+1)];
 let lo=Math.min(...values),hi=Math.max(...values);
 if(hi-lo<.01){hi=1;lo=-1}
 const unit=Math.pow(10,Math.floor(Math.log10((hi-lo)/4)));
 const step=[1,2,2.5,5,10].map(n=>n*unit).find(n=>n>=(hi-lo)/4)||10*unit;
 lo=Math.floor(lo/step)*step;hi=Math.ceil(hi/step)*step;
 const X=i=>L+(R-L)*i/end,Y=v=>B-(B-T)*(v-lo)/(hi-lo);
 const txt=(x,y,str,a='end',c='var(--sub)')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+a+'" fill="'+c+'">'+str+'</text>';
 const line=(x,y,u,v,c='#e0e7f2',style='')=>'<path d="M'+x+' '+y+'L'+u+' '+v+'" fill="none" stroke="'+c+'" '+style+'/>';
 const scale=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',notation:'compact',maximumFractionDigits:2});
 let g='';
 for(let j=0;j<=Math.round((hi-lo)/step);j++){
   const val=lo+j*step,y=Y(val);
   g+=line(L,y,R,y,abs(val)<.001?'#8095b6':'var(--line)')+txt(L-8,y+4,scale.format(abs(val)<.001?0:val));
 }
 const n=Math.min(end,small?3:6);
 for(let i=0;i<=n;i++){const k=Math.round(i*end/n);g+=txt(X(k),H-7,i===0?'Today':k%12?'Mo '+k:k/12+' yr',i===0?'start':i===n?'end':'middle')}
 const guide=(i)=>line(X(i),T,X(i),B,'#8397b5','stroke-dasharray="4 4"');
 if(r.first&&r.first<=end){
 const x=X(r.first);
 g+=guide(r.first)+txt(Math.min(R-42,Math.max(L+42,x)),15,'Break-even','middle','var(--blue)');
 }
 g+=guide(t);
 const curve=(p,c,dashed)=>{
 const pts=p.series.slice(0,end+1).map((v,i)=>X(i).toFixed(2)+','+Y(v).toFixed(2));
 const path=(a,opacity)=>'<polyline points="'+a.join(' ')+'" fill="none" stroke="'+c+'" stroke-opacity="'+opacity+'" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" '+(dashed?'stroke-dasharray="7 5"':'')+'/>';
 return path(pts,.25)+path(pts.slice(0,t+1),1)+'<circle cx="'+X(t)+'" cy="'+Y(p.net(t))+'" r="5" stroke="white" stroke-width="2" fill="'+c+'"/>';
 };
 g+=curve(r,plan==='same'?'var(--green)':'var(--blue)',false);
 if(r.first&&r.first<=end)g+='<circle cx="'+X(r.first)+'" cy="'+Y(r.net(r.first))+'" r="3.5" stroke="#2454dd" stroke-width="2" fill="white"/>';
 const key=plan==='same'?'Same payment':'New minimum';
 $('graphLabel').textContent=(t?'Month '+t:'Today')+' · '+signed(r.net(t),true);
 $('scaleText').textContent=key;
 $('chart').innerHTML='<svg role="img" aria-label="Net savings at month '+t+' with '+key+' '+exact(r.net(t))+'" viewBox="0 0 '+w+' '+H+'">'+g+'</svg>';
}
$('animateGraph').onclick=()=>{
 if(!state)return;
 if(timer!==null){stopGraph();plot(state,state.horizonLabel);return}
 const m=state,start=performance.now();let last=-1;
 $('graphPlayLabel').textContent='Finish';
 function frame(now){
  const t=Math.min(m.horizonLabel,Math.max(0,Math.floor((now-start)/4300*m.horizonLabel)));
  if(last!==t)plot(m,t);
  last=t;
  if(t<m.horizonLabel)timer=requestAnimationFrame(frame);else stopGraph();
 }
 timer=requestAnimationFrame(frame);
};
$('allYears').onchange=render;
window.matchMedia('(max-width:620px)').addEventListener('change',()=>{if(state)render()});
function downloadCSV(m){
 const labels=['month','current_pi','current_interest','current_balance','refi_pi','refi_interest','refi_balance','same_pi','same_interest','same_balance','net_fees','penalty','refi_net_saved_to_date','same_net_saved_to_date'];
 const csv=[labels.join(',')];
 for(let i=0;i<=m.max;i++){
  const cells=[i];
  for(const p of [m.old,m.offer,m.same]){
   const row=p?.rows[i];
   cells.push(...(p?[row?.amount||0,row?.charge||0,row?.balance||0]:[null,null,null]));
  }
  cells.push(i?0:m.v.cost,i?0:m.v.penalty,m.regular.net(i),m.fast?.net(i));
  csv.push(cells.map((n,j)=>!j?n:n==null?'':n.toFixed(2)).join(','));
 }
 const link=document.createElement('a');
 link.href=URL.createObjectURL(new Blob([csv.join('\r\n')],{type:'text/csv'}));
 link.download='Refinance-monthly-comparison.csv';root.append(link);link.click();link.remove();
 setTimeout(()=>URL.revokeObjectURL(link.href),3000);
}
$('mathDetail').onclick=e=>{if(state&&e.target.closest('#downloadCSV'))downloadCSV(state)};
// A canceled edit restores the entire prior example including the selected strategy.
let before=null;
const fields=['amount','term','rate','quote','cost','penalty','length','custom','paid','balance','asof','start','horizon'];
function edit(){
 before={values:fields.map(id=>$(id).value),roll:$('roll').checked,max:$('horizon').max,endMode,plan,sample:$('sample').textContent,full:$('allYears').checked, adjusted:$('adjust').open};
 $('editor').showModal();$('editor').scrollTop=0;
}
$('editor').onclose=()=>{
 if(!before)return;
 $('horizon').max=before.max;
 fields.forEach((id,i)=>$(id).value=before.values[i]);
 $('roll').checked=before.roll;endMode=before.endMode;plan=before.plan;
 $('adjust').open=before.adjusted;$('sample').textContent=before.sample;$('allYears').checked=before.full;
 before=null;render();
};
$('closeEdit').onclick=()=>$('editor').close();
$('detailsBtn').onclick=$('fix').onclick=edit;
$('inputs').onsubmit=e=>{
 e.preventDefault();render();
 if(!state){$('error').scrollIntoView({block:'center'});return}
 before=null;$('editor').close();
};
$('inputs').oninput=e=>{
 if(e.target.id==='horizon')endMode=false;
 mark();render();
};
$('stay').onchange=()=>{plan=$('stay').checked?'same':'minimum';render()};
$('when').onchange=()=>{
 const value=$('when').value;
 if(value==='other'){render();edit();$('horizon').focus();return}
 endMode=value==='end';if(!endMode)$('horizon').value=value;
 render()
};
$('openFull').onclick=()=>{
 const open=$('full').hidden;
 $('full').hidden=!open;$('openFull').setAttribute('aria-expanded',String(open));
 $('fullLabel').textContent=open?'Hide details':'See details';
 if(open)$('openFull').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
};
$('sTime').oninput=()=>{endMode=false;$('horizon').value=$('sTime').value;render()};
$('layout').onclick=()=>{
 mode=mode==='timeline'?'compare':'timeline';render();
 if($('out').getBoundingClientRect().top<0)$('out').scrollIntoView({block:'start'});
};
currency.forEach(id=>{
 const el=$(id);
 el.onfocus=()=>{try{if(raw(id)!=null)el.value=el.value.replaceAll(',','')}catch{}};
 el.onblur=()=>{try{const n=raw(id);if(Number.isFinite(n))el.value=stringCash(n)}catch{}};
});
$('hints').onclick=e=>{
 const btn=e.target.closest('button[data-h]');if(!btn)return;
 endMode=btn.dataset.h==='end';if(!endMode)$('horizon').value=btn.dataset.h;mark();render();
};
qa('[data-plan]').forEach(b=>b.onclick=()=>{plan=b.dataset.plan;render()});
$('precision').onclick=()=>{cents=!cents;$('precision').setAttribute('aria-pressed',String(cents));$('precision').textContent=cents?'Round totals':'Show cents';render()};
$('reset').onclick=reset;
$('resetTerm').onclick=()=>{$('length').value=$('length').value==='match'?'360':'match';mark();render()};
for(const k of ['zero','fees'])$(k).onclick=()=>{
 $('cost').value=k==='zero'?'0':'3,000';$('penalty').value='0';$('roll').checked=false;mark();render();
};
reset();

// Stop the timeline on tab change, retaining the chosen horizon.
new MutationObserver(() => {
 if (panel.hidden && timer !== null) {
  stopGraph();
  render();
 }
}).observe(panel, {attributes:true, attributeFilter:['hidden']});


// Each scene can be sought deterministically. Animated numbers use the same
// amortization rows and final rounded totals as the table.
const sceneSeconds=[5.7,6,5.9,6.9,7.5,6.7];
const topics=['The rate change','The break-even point','Your next move','The same payment','Before you sign','The decision'];
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>1-(1-clamp(x))**3;
function buildStory(m,i){
 const {old:o,offer:n,same:s,regular:r,fast:f,horizon:h,v,fees}=m;
 const amount=(x,sign=false)=>'<b data-count="'+x+'" data-sign="'+(sign?1:0)+'">'+(sign?signed(x,true):exact(x))+'</b>';
 const label=(k,x)=>'<div class="svalue"><span>'+k+'</span><strong>'+x+'</strong></div>';
 const twin=(k,p)=>'<div class="offerBox"><span>'+k+'</span><b>'+pct(p.rate)+'</b><div class="sPair"><div><span>Interest due</span><strong>'+exact(p.at(1).charge)+'</strong></div><div><span>Monthly P&amp;I</span><strong>'+exact(p.pay)+'</strong></div></div></div>';
 const bar=(name,end,frac,blue=false)=>'<div class="sbar"><div><span>'+name+'</span><b>'+end+'</b></div><div class="track"><div data-grow style="width:'+100*frac+'%" class="'+(blue?'sblue':'')+'"></div></div></div>';
 const chip=(k,x)=>'<div class="chip"><span>'+k+'</span><b>'+x+'</b></div>';
 const check=(k,title,desc)=>'<div class="scheck" data-reveal><span>'+icon(k)+'</span><b>'+title+'</b><p>'+desc+'</p></div>';
 let title,inner,foot;
 if(i===0){
  const d=o.at(1).charge-n.at(1).charge;
  title=abs(abs(v.rate-v.quote)-.5)<.000001&&v.rate>v.quote?'What does half a point save?':'How much changes next month?';
  inner='<div class="orig"><span>'+(m.elapsed?period(m.elapsed)+' into a ':'Start of a ')+money(v.amount)+' loan · '+v.term+'-year term</span><div class="twins">'+twin('Current loan',o)+twin('New minimum',n)+'</div></div>';
  foot=amount(abs(d))+(pos(d)===0?' change in next month’s interest.':(d>0?' less':' more')+' interest next month.')+' <span>Balance today · '+exact(o.start)+'</span>';
 }else if(i===1){
  title=fees?'When do you earn back the fees?':'Do savings start right away?';
  const end=Math.min(m.max,Math.max(12,Math.ceil((r.first||Math.min(m.max,h))*1.6)));
  const values=r.series.slice(0,end+1),low=Math.min(0,...values),high=Math.max(0,...values),X=k=>8+560*k/end,Y=d=>155-135*(d-low)/(high-low||1);
  const svg='<svg viewBox="0 0 576 185" aria-hidden="true"><path d="M8 '+Y(0)+'H568" stroke="#a6bfeb" stroke-width="1.4" stroke-dasharray="5 5"/>'+
   (r.first?'<path stroke="#9fb2d6" stroke-width="1.5" stroke-dasharray="3 4" d="M'+X(r.first)+' 12V160"/>':'')+
   '<path id="sPath" stroke="#61e7cd" stroke-width="5" stroke-linecap="round" fill="none" d="M'+values.map((x,j)=>X(j).toFixed(2)+' '+Y(x).toFixed(2)).join(' L')+'"/>'+
   '<circle id="sDot" r="6" fill="white"/><text x="8" y="182">Today</text><text text-anchor="end" x="568" y="182">Month '+end+'</text></svg>';
  inner='<div class="feeStory"><div>'+chip('Closing costs',exact(v.cost))+chip('Payoff penalty',exact(v.penalty))+chip('Total fees',exact(fees))+'</div><div class="feeGraph"><span>Interest saved after fees</span>'+svg+'</div></div>';
  foot='<b>'+firstText(m,r)+'</b> · '+(r.first?'Interest savings '+(fees?'cover your costs.':'begin.'):'No net gain on the minimum plan.')+(r.loss?' The gain reverses in month '+r.loss+'.':'');
 }else if(i===2){
  title=h===m.max?'If you stay until payoff…':'If you sell or refinance in '+period(h)+'…';
  const a=o.at(h).interest,b=n.at(h).interest+fees,top=Math.max(1,a,b);
  inner='<div class="bars">'+bar('Stay · interest',exact(a),a/top,true)+bar('Refinance · interest + fees',exact(b),b/top)+'</div>';
  foot='At the new minimum, '+(pos(r.atExit)===0?'both loans cost the same.':'you’re '+amount(abs(r.atExit))+(r.atExit>0?' ahead.':' behind.'));
 }else if(i===3){
  title=s?'Keep paying '+exact(o.pay)+' a month?':'Can you keep your payment?';
  if(s){
   const top=Math.max(o.months,s.months);
   inner='<div class="bars">'+bar('Current payoff',period(o.months),o.months/top,true)+bar('Refinance · same payment',period(s.months),s.months/top)+'</div>';
   foot=(f.months>0?'<b>'+period(f.months)+' earlier.</b> ':f.months<0?'<b>'+period(-f.months)+' later.</b> ':'Same payoff month. ')+amount(abs(f.saved))+(pos(f.saved)===0?' difference in':f.saved<0?' more':' less')+' interest before fees.';
  }else{
   inner='<div class="twins">'+label('Current payment',exact(o.pay))+label('New minimum',exact(n.pay))+'</div>';
   foot='The new loan requires '+amount(-r.delta)+' more each month.';
  }
 }else if(i===4){
  title='Three checks before you sign';
  inner='<div class="schecks">'+check('receipt','Closing costs','Verify '+money(v.cost)+' after credits. Check for fees added to the loan.')+check('file','Payoff penalty','Confirm the '+money(v.penalty)+' estimate. Check the new loan’s terms too.')+check('calendar','Your next move',r.first&&r.first>1?'Selling or refinancing before month '+r.first+'? You may lose money.':'Check savings at your next sale or refinance date.')+'</div>';
  foot='Compare fixed offers with <b>7/1 or 10/1 ARMs.</b> Check the maximum payment after rates adjust.';
 }else{
  const win=pos(r.atExit),pick=f&&pos(f.atExit)>0&&pos(f.atExit-r.atExit)>0;
  title=pick?'Keeping your payment saves more.':win>0?'Refinancing costs less.':win===0?'The two costs match.':'Staying costs less at your exit.';
  inner='<div class="decision"><span>Net savings '+exitText(m)+' · after fees</span><div class="twins">'+label('New minimum',amount(r.atExit,true))+label(f?'Same payment':'Current loan',amount(f?f.atExit:0,true))+'</div></div>';
  foot=r.loss?'The minimum plan loses its advantage in month '+r.loss+'. Compare the full term.':pick?'If affordable, pay extra principal. '+(pos(f.life)<0?'Full-term extra cost ':'Full-term savings ')+amount(abs(f.life))+' after fees.':win>0?'Get a written quote for '+span(n.months)+'. Confirm the rate, fees and monthly payment.':'Try a lower rate or smaller fees. Check the result again at your planned exit.';
 }
 $('story').innerHTML='<div class="stage scene-'+i+'"><div class="stopline"><span class="chapter">'+topics[i]+'</span><div>0'+(i+1)+' / 0'+topics.length+'</div></div><div class="ribbon">'+topics.map((t,j)=>'<span class="'+(j<i?'done':j===i?'now':'')+'"></span>').join('')+'</div><h2>'+title+'</h2><div class="sInner">'+inner+'</div><div class="sfoot">'+foot+'</div></div>';
}
let activeScene=-1,activeModel=null;
function paintStory(m,i,t){
 if(i!==activeScene||m!==activeModel){buildStory(m,i);activeScene=i;activeModel=m}
 const a=ease(t/.56),b=ease((t-.14)/1.45),c=ease((t-.48)/1.25);
 const title=$('story').querySelector('h2');
 title.style.opacity=.35+.65*a;title.style.transform='translateY('+((1-a)*.85)+'cqw)';
 const body=$('story').querySelector('.sInner');
 body.style.opacity=.28+.72*a;
 const foot=$('story').querySelector('.sfoot');
 foot.style.opacity=.25+.75*ease((t-.38)/.45);
 qa('#story [data-count]').forEach(el=>{
   const val=Number(el.dataset.count)*c;
   el.textContent=el.dataset.sign==='1'?signed(val,true):exact(val);
 });
 qa('#story .offerBox,#story .svalue,#story [data-reveal]').forEach((el,j)=>{
   const p=ease((t-j*.23)/.94);
   el.style.opacity=.22+.78*p;el.style.transform='translateY('+(1-p)*1.7+'cqw)';
 });
 qa('#story [data-grow]').forEach((el,j)=>el.style.transform='scaleX('+ease((t-.12-j*.22)/1.55)+')');
 const path=$('sPath');
 if(path){
  const length=path.getTotalLength(),point=path.getPointAtLength(length*b);
  path.style.strokeDasharray=length+' '+(length+2);path.style.strokeDashoffset=length*(1-b);
  $('sDot').setAttribute('cx',point.x);$('sDot').setAttribute('cy',point.y);
 }
}
let animation=null,sceneIndex=0,passed=0,stamp=0;
const noMotion=window.matchMedia('(prefers-reduced-motion:reduce)');
function haltStory(){
 if(animation!==null)cancelAnimationFrame(animation);animation=null;
 $('pause').textContent=passed>=sceneSeconds[sceneIndex]&&sceneIndex===topics.length-1?'Replay':'Play';
}
function drawScene(){
 paintStory(state,sceneIndex,noMotion.matches?3:passed);
 if(sceneIndex===0 && root.activeElement===$('prev')) $('pause').focus();
 $('prev').disabled=sceneIndex===0;
 $('next').textContent=sceneIndex===topics.length-1?'Done':'Next';
}
function runStory(){
 if(assignedEnd()) {sceneIndex=0;passed=0}
 stamp=performance.now();
 $('pause').textContent='Pause';
 function step(now){
  passed+=Math.max(0,(now-stamp)/1000);stamp=now;
  if(passed>=sceneSeconds[sceneIndex]){
    if(assignedEnd()){drawScene();haltStory();return}
    passed=0;sceneIndex++;
  }
  drawScene();animation=requestAnimationFrame(step);
 }
 animation=requestAnimationFrame(step);
}
function assignedEnd(){return sceneIndex===topics.length-1&&passed>=sceneSeconds[sceneIndex]}
function moveScene(d){
 if(sceneIndex+d>=topics.length){$('movie').close();return}
 sceneIndex=Math.max(0,sceneIndex+d);passed=animation===null?2:0;
 stamp=performance.now();drawScene();
 if(animation===null)$('pause').textContent='Play';
}
function openStory(){
 if(!state)return;
 stopGraph();if(mode==='timeline')plot(state,state.horizonLabel);
 haltStory();passed=sceneIndex=0;$('movie').showModal();drawScene();
 if(!noMotion.matches)runStory();else $('pause').textContent='Play';
}
$('movie').onclose=haltStory;
$('closeMovie').onclick=()=>$('movie').close();
$('pause').onclick=()=>{if(animation===null)runStory();else haltStory()};
$('next').onclick=()=>moveScene(1);$('prev').onclick=()=>moveScene(-1);
$('play').onclick=openStory;
$('movie').onkeydown=e=>{
 if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();moveScene(e.key==='ArrowLeft'?-1:1)}
};

})();
