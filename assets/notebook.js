(()=>{
'use strict';
const $=(s,p=document)=>p.querySelector(s), all=(s,p=document)=>Array.from(p.querySelectorAll(s));
const lessons=[
  {
    "topic": "Earn",
    "title": "Jobs & paychecks",
    "blurb": "Compare pay rates and see what an extra hour of work earns.",
    "url": "learn/make-jobs.html"
  },
  {
    "topic": "Earn",
    "title": "Tax basics",
    "blurb": "Follow money from the hours on your time sheet to the deposit in your bank.",
    "url": "learn/make-taxes.html"
  },
  {
    "topic": "Earn",
    "title": "Side hustles",
    "blurb": "Price a weekend job and count the time and supplies it takes.",
    "url": "learn/make-hustles.html"
  },
  {
    "topic": "Save",
    "title": "Smart banking",
    "blurb": "Compare interest on savings and cash back on purchases.",
    "url": "learn/save-banking.html"
  },
  {
    "topic": "Save",
    "title": "Budgeting",
    "blurb": "Build a monthly plan that leaves room for a laptop and a little fun.",
    "url": "learn/save-budget.html"
  },
  {
    "topic": "Save",
    "title": "Emergency fund",
    "blurb": "Figure out how much to put aside for the next unexpected repair.",
    "url": "learn/save-emergency.html"
  },
  {
    "topic": "Invest",
    "title": "Investment types",
    "blurb": "Compare the risks of a bond, a stock fund and other investments.",
    "url": "learn/invest-funds.html"
  },
  {
    "topic": "Invest",
    "title": "What is a stock?",
    "blurb": "See what owning a share means when a company gains or loses value.",
    "url": "learn/invest-stocks.html"
  },
  {
    "topic": "Invest",
    "title": "Compound interest",
    "blurb": "Compare two starting dates and see how interest earns more interest.",
    "url": "learn/invest-compound.html"
  },
  {
    "topic": "Protect",
    "title": "Credit & debt",
    "blurb": "Find out what a smaller monthly payment could cost over time.",
    "url": "learn/protect-credit.html"
  },
  {
    "topic": "Protect",
    "title": "Insurance",
    "blurb": "Calculate how much of a repair bill you might have to pay.",
    "url": "learn/protect-insurance.html"
  },
  {
    "topic": "Protect",
    "title": "Scams & identity theft",
    "blurb": "Look for warning signs in messages that ask for money or a login code.",
    "url": "learn/protect-secure.html"
  }
];
const main=$('main'),page=document.body.dataset.page,dialog=$('#pop'),contents=$('#contents'),links=$('#pop-links');
const topics=['Invest','Save','Earn','Protect'],categories=[...topics,'Practice'];
const shapes={
  Earn:'<rect x="2" y="6.5" width="20" height="14" rx="3"/><path d="M8 6V4q0-2 2-2h4q2 0 2 2v2M2 12q10 5 20 0M12 12v3"/>',
  Save:'<path d="M4 9Q7 3 15 6l5-2-.5 5 1.7 2h1v4h-1.5L18 20h-2.5v-2H9v2H6l-2-5Q2 13 4 9Zm0 2Q0 11 1 8M9 9h3m5 2h.2"/>',
  Invest:'<path d="M3 3v18h18M6 15l5-6 4 3 6-8m-5 0h5v5"/>',
  Protect:'<path d="M12 2Q8 5 3 5v6q0 7 9 11 9-4 9-11V5q-4 0-9-3ZM8 12l3 3 5-6"/>',
  Practice:'<path d="M14 2 3 14h8l-1 8 11-12h-8z"/>',
  search:'<circle cx="10.2" cy="10.2" r="7.1"/><path d="m16 16 5 5"/>',
  copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V4q0-2-2-2H4q-2 0-2 2v9q0 2 2 2h1"/>',
  plus:'<path d="M5 12h14M12 5v14"/>', check:'<path d="m4 12 5 5L20 6"/>',
  book:'<path d="M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1v15Z"/>',
  calc:'<rect x="4" y="2" width="16" height="20" rx="3"/><path d="M8 7h8M8 12h.1M12 12h.1M16 12h.1M8 17h.1M12 17h.1M16 17h.1"/>',
  spark:'<path d="M9 4q0 7-7 9 7 0 7 9 1-8 8-9-7-2-8-9zM18 1v7m-3-3h6m-2 11v5m-2.5-2.5h5"/>',
  pen:'<path d="m4 15 12-12q2-2 4 0t0 4L8 19l-6 2zM14 5l4 4M4 15l4 4M13 21h8"/>',
  restart:'<path d="M4 11a8 8 0 1 1 2 7M3 4v7h7"/>',
  note:'<path d="M5 3h14q2 0 2 2v10l-6 6H5q-2 0-2-2V5q0-2 2-2zM15 21v-6h6M7 8h10M7 12h5"/>'
};
const ico=(k,n=21)=>'<svg class="ico" width="'+n+'" height="'+n+'" aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" fill="none">'+shapes[k]+'</svg>';
const underline=t=>'<span class="inkline">'+t+'<svg aria-hidden="true" viewBox="0 0 190 14" preserveAspectRatio="none"><path d="M2 10 Q74 -1 187 6 M23 12 Q110 4 168 9"/></svg></span>';
const loop=t=>'<span class="circle">'+t+'<svg aria-hidden="true" viewBox="0 0 184 78" preserveAspectRatio="none"><path d="M149 9C107 -1 4 3 4 39C4 84 179 82 180 38C181 2 71 0 33 15"/></svg></span>';
const swipe=t=>'<span class="swipe">'+t+'</span>';
const pencil='<svg class="pencil-line" viewBox="0 0 68 40" aria-hidden="true"><path d="M65 6Q52 36 4 28m11-11L3 28l14 8"/></svg>';
const lines='<svg class="rays" viewBox="0 0 48 52" aria-hidden="true"><path d="m5 26 7-21M17 33 39 15M23 46l20-4"/></svg>';
const search=name=>'<label class="lookup">'+ico('search',20)+'<input type="search" aria-label="'+name+'" placeholder="'+name+'" autocomplete="off"></label>';
const filter=(items,title='Filter results')=>'<div class="filter" role="group" aria-label="'+title+'">'+items.map((label,i)=>'<button aria-pressed="'+(!i)+'" data-filter="'+i+'">'+label+'</button>').join('')+'</div>';
const pressed=(b)=>all('button',b.parentElement).forEach(x=>x.setAttribute('aria-pressed',x===b));
const money=x=>x.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2,minimumFractionDigits:0});
const clean=t=>t.toLowerCase().replace(/[^a-z0-9]/g,'');
const match=(a,q)=>clean(a).includes(clean(q));
const elink=(url,name)=>'<a class="extern" rel="noopener" target="_blank" href="'+url+'">'+name+'</a>';
const spotlight=(left,right,cls='')=>'<section class="graph '+cls+'"><div class="wrap spread"><div class="lead">'+left+'</div><div class="sample">'+right+'</div></div></section>';
const empty='<div class="empty">Nothing matched. Try another word or <button class="text-btn" data-clear>clear filters</button>.</div>';
const tools=[
 ['Earn','Side hustle income','What could I earn per month?',0],
 ['Earn','Take-home pay','How much will I actually get?',1],
 ['Save','Cash back','Compare two rewards rates.',3],
 ['Save','Savings goal','When can I buy that laptop?',4],
 ['Save','Emergency fund','Plan for a surprise expense.',5],
 ['Invest','Compound growth','What if I invest $50 a month?',8],
 ['Invest','Rule of 72','How long could doubling take?',8],
 ['Protect','Credit & loan rates','How much can a better rate save?',9],
 ['Protect','Minimum payments','How long will a balance last?',9],
 ['Protect','Mortgage calculator','Compare home and car loans.'],
 ['Earn','Side hustle explorer','Find a job that fits after school.',2],
 ['Save','Needs vs. wants','Sort everyday purchases.',4],
 ['Invest','Risk ladder','Where does risk rise?',6],
 ['Invest','Stock scenarios','What could happen to $500?',7],
 ['Protect','Premium vs. deductible','Compare two insurance plans.',10],
 ['Protect','Scam or legit?','Spot the clues in five messages.',11],
 ['Practice','Money quiz','Try 12 questions from four topics.'],
 ['Practice','Ask AI','Pick a prompt to copy and try.']
];
function modal(eyebrow,title,body='',related=''){
 $('#pop-tag').textContent=eyebrow;$('#pop-title').textContent=title;contents.innerHTML=body;links.innerHTML=related;
 if(!dialog.open) dialog.showModal();
 dialog.scrollTop=0;$('#close').focus({preventScroll:true});
}
const anchors=['t-skill','t-paycheck','t-cashback','plan','t-emergency','t-compound','t-r72','t-credit','t-debt',null,'t-hustles','sorter','t-ladder','t-scenario','t-deductible','t-scams'];
function toolHref(i){
 if(i===9)return 'mortgage-calculator/';
 return lessons[tools[i][3]].url+'#'+anchors[i];
}
const smallScreen=window.matchMedia('(max-width:760px)');
smallScreen.addEventListener('change',()=>all('.folder h3').forEach(el=>el.setAttribute('aria-level', smallScreen.matches?'2':'3')));
function group(name,rows,cls=''){
 return rows.length?'<section class="folder '+name+' '+cls+'"><h3 aria-level="'+(smallScreen.matches?'2':'3')+'">'+ico(name,24)+name+'<span>'+rows.length+'</span></h3><div class="paper-list">'+rows.join('')+'</div></section>':'';
}
function bindList(draw){
 let f=0;
 const filters=all('.filter button',main);
 const keys=['all','calc','tools'];
 filters.forEach((button,i)=>button.addEventListener('click',()=>{pressed(button);f=i;update()}));
 if(page==='tools'){
   let saved;
   try{saved=sessionStorage.getItem('toolsTab')}catch{}
   const fragment={ 'col-tools':2, 'tab-tools':2, 'col-calc':1, 'tab-calc':1 };
   f=fragment[location.hash.slice(1)] ?? (keys.includes(saved)?keys.indexOf(saved):Number(smallScreen.matches));
   filters[1].id='tab-calc';
   filters[2].id='tab-tools';
   pressed(filters[f]);
   smallScreen.addEventListener('change',()=>{
     if(!saved){f=Number(smallScreen.matches);pressed(filters[f]);update()}
   });
   filters.forEach((b,i)=>{
     b.addEventListener('click',()=>{
       saved=keys[i];
       try{sessionStorage.setItem('toolsTab',saved)}catch{}
     });
     b.addEventListener('keydown',e=>{
       if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
       e.preventDefault();
       const next=filters[(i+(e.key==='ArrowRight'?1:2))%3];
       next.click();next.focus();
     });
   });
 }
 const searcher=$('.lookup input');
 if(page==='glossary')searcher.id='glossary-search';
 function update(){draw(f,searcher?.value.trim()||'')}

 if(searcher)searcher.oninput=update;
 $('#directory').addEventListener('click',e=>{if(e.target.closest('[data-clear]')){if(searcher)searcher.value='';$('.filter button').click();searcher?.focus()}});update()
}
// List order is independent of the stable tool IDs used by lessons and activities.
const toolOrder=[5,6,12,13,3,4,2,11,0,1,10,7,8,9,14,15,16,17];
function renderTools(){
 main.innerHTML=`<section class="slip-graph">
<div class="slip-inner">
<section>
<div class="slip-eyebrow">Tools &amp; calculators</div>
<h1>Where did my <span class="slip-circle">$30<svg aria-hidden="true" viewBox="0 0 184 78" preserveAspectRatio="none"><path d="M141 9C96 -2 4 5 4 39C4 85 179 83 180 38C181 1 72 0 33 15"/></svg></span> go?</h1>
<div class="slip-interact">
<div class="slip-options" role="group" aria-label="Hours worked">
<button aria-pressed="false" data-hours="8">8 hrs</button><button aria-pressed="true" data-hours="10">10 hrs</button><button aria-pressed="false" data-hours="15">15 hrs</button>
</div>
<div class="slip-hint"><svg viewBox="0 0 68 40" aria-hidden="true"><path d="M65 6Q52 36 4 28m11-11L3 28l14 8"/></svg><span>Try more hours!</span></div>
</div>
<p class="slip-explain">At $17 an hour, with $30 withheld in this example.</p>
</section>
<div class="slip-receipt">
<div class="slip-sheet">
<div class="slip-top"><span>Weekly pay stub</span><span>Sample</span></div>
<div class="slip-numbers" aria-live="polite">
<div><span id="hours">10 hrs × $17</span><strong id="gross">$170</strong></div>
<button class="slip-tax" id="tax" aria-haspopup="dialog"><span>Tax withholding <i>?</i></span><strong>−$30</strong></button>
<div class="slip-pay"><span>Take-home pay</span><strong id="take">$140</strong></div>
</div>
<div class="slip-bottom"><div class="slip-barcode"></div><span>High School Finance</span></div>
</div>
<div class="slip-tape"></div><svg class="slip-rays" viewBox="0 0 48 52" aria-hidden="true"><path d="m5 26 7-21M17 33 39 15M23 46l20-4"/></svg>
</div></div>
</section>`+
 '<section class="wrap directory" id="directory"><div class="dir-head"><h2 class="desk-title">Explore the tools</h2><h1 class="phone-title">Explore the '+underline('tools')+'</h1>'+search('Search all 18 tools')+'</div><div class="toolbar">'+filter(['All <span>18</span>','Calculators <span>10</span>','Activities <span>8</span>'],'Type of tool')+'<span id="count" role="status"></span></div><div class="folders" id="tool-list"></div><div id="practice"></div></section>';
 all('[data-hours]').forEach(b=>b.onclick=()=>{pressed(b);let n=+b.dataset.hours;$('#hours').textContent=n+' hrs × $17';$('#gross').textContent=money(n*17);$('#take').textContent=money(n*17-30);$('.slip-hint span').textContent=(n===15?'Try fewer hours!':'Try more hours!')});
 $('#tax').onclick=()=>modal('Your sample paycheck','Where did my $30 go?','<p>Your employer sends part of your pay to the government for taxes. That’s called <strong>withholding</strong>.</p><div class="result"><strong>'+$('#gross').textContent+' − $30 = '+$('#take').textContent+'</strong><p>Gross pay minus withholding gives you take-home pay in this example.</p></div><p>A real paycheck may include several taxes and other deductions. The amount withheld can change with your earnings.</p>','<a href="glossary.html#pay-stub">Explore a pay stub in the glossary</a>');
 bindList((f,q)=>{
  let count=0;
  const rows=categories.map(cat=>toolOrder.map(i=>{
    const [t,title,desc]=tools[i];
    if(cat!==t||(f===1&&i>=10)||(f===2&&i<10)||!match([title,desc,t,i<10?'calculator':'activity',i===5?'compound interest':i===9?'car loan calculator auto loan':i===7?'credit score simulator':i===1?'paycheck gross net wages tax':i===0?'skill income':'' ].join(' '),q))return '';
    count++;const inside='<span class="tool-name">'+title+'</span><span class="tool-desc">'+desc+'</span>';
    return i<16?'<a class="dir-row" href="'+toolHref(i)+'">'+inside+'</a>':'<a class="dir-row" href="'+(i===16?'quiz':'ask-ai')+'.html">'+ico(i===16?'Practice':'spark',26)+'<span>'+inside+'</span></a>'
  }).filter(Boolean));
  $('#count').textContent=q?count+' match'+(count===1?'':'es'):'';
  $('#tool-list').innerHTML=topics.map((cat,i)=>group(cat,rows[i])).join('')||(!count?empty:'');
  $('#practice').innerHTML=rows[topics.length].join('');
 });
}

function renderGlossary(){
 const examples={
  "Gross pay": "Ten hours at $17 an hour gives you $170 in gross pay.",
  "Net pay (take-home)": "If your employer takes $30 out of a $170 paycheck, you take home $140.",
  "Withholding": "Your pay stub shows $12 sent to the IRS toward your federal income tax.",
  "W-2": "If you worked for a café and a bookstore, each employer may send you a separate W-2.",
  "FICA": "Your pay stub might show separate deductions for Social Security and Medicare.",
  "Tax refund": "If you paid $180 toward a final tax bill of $130, the difference is a $50 refund.",
  "Self-employment tax": "A student running a tutoring business may owe this tax on the profit.",
  "Budget": "Of $200 this month, you set aside $60 for transit, $90 for food and $50 for savings.",
  "50/30/20 rule": "With $400, that works out to $200 for needs, $120 for wants and $80 for savings or debt.",
  "Pay yourself first": "On payday, your bank automatically moves $15 into your laptop fund.",
  "Emergency fund": "When your bike tire splits on the way to work, you have $35 saved for a replacement.",
  "Checking account": "You use a debit card linked to your checking account to pay for lunch.",
  "High-yield savings account": "You compare two savings accounts to see which could earn more on your summer pay.",
  "Interest": "Your bank credits $2 in interest, bringing your $100 balance to $102.",
  "APR": "A car loan with a required upfront fee may have an APR above its interest rate.",
  "Cash back": "A card offering 2% cash back on a $50 purchase earns you $1.",
  "Stock (share)": "If a company has 1,000 equal shares and you own 10, you own 1% of it.",
  "Dividend": "A cash dividend of $2 per share pays you $10 for five shares.",
  "Bond": "A city sells bonds to pay for a new library and promises interest to the buyers.",
  "Mutual fund": "Your share of a fund can give you a stake in dozens of companies.",
  "Index fund": "A fund tracking the S&P 500 aims to follow the ups and downs of that group of stocks.",
  "Diversification": "With stocks in several industries, a slump in airline sales affects only part of your portfolio.",
  "Brokerage account": "A parent uses a custodial brokerage account to buy fund shares for a teen.",
  "Compound interest": "At 5% compounded yearly, $100 grows to $105 after one year and $110.25 after two.",
  "Rule of 72": "At a hypothetical 6% annual return, 72 divided by 6 suggests about 12 years.",
  "Inflation": "If a typical basket of goods rises from $50 to $53, the same $50 buys less.",
  "Crypto": "The value of $20 worth of bitcoin can rise or fall while you hold it.",
  "Credit card": "When you put a $40 backpack on your card, you owe the issuer $40 for that purchase.",
  "Credit score": "A lender may use your score when deciding what rate to offer on a car loan.",
  "Credit utilization": "A $100 balance on a card with a $500 limit means 20% utilization.",
  "Secured credit card": "A $300 deposit might give you a $300 credit limit, and purchases still come with a bill.",
  "Minimum payment": "If the minimum is $25 on a $300 bill, paying just that leaves $275 before any new charges or interest.",
  "Co-signer": "If a student misses car payments, the lender can seek payment from the parent who co-signed.",
  "Credit freeze": "You temporarily lift a freeze so a lender can check your credit for a loan application.",
  "Premium": "Your monthly car insurance payment is a premium even in months when you file no claims.",
  "Deductible": "On a covered $900 repair with a $250 deductible, the insurer could pay the other $650.",
  "Coverage limit": "If a policy covers up to $1,000 for a bike, a $1,400 bike can leave a $400 gap or more.",
  "Renters insurance": "A policy may help replace a laptop stolen from your rented apartment.",
  "Phishing": "A text pretending to be your bank sends you to a fake login page.",
  "Identity theft": "Someone uses your Social Security number to open a phone account in your name."
};
 const terms=all('.term',main).map(el=>{
   const word=$('dt',el).textContent;
   return [el.closest('section').dataset.topic,word,$('dd',el).innerHTML,examples[word]||''];
 });
 const docs=[
  ['Savings','Savings statement',1,[
   ['Opening balance','$200','You had $200 in savings at the start of this period.'],
   ['Interest','+$2','The bank added $2 to your savings. You earned it without making another deposit.'],
   ['Closing balance','$202','Your $200 starting balance plus $2 in interest leaves $202 at the end of this period.']]],
  ['Pay stub','Weekly pay stub',2,[
   ['Gross pay','$170','You worked 10 hours at $17 an hour. You earned $170 before deductions.'],
   ['Tax withholding','−$30','Your employer sent $30 of your earnings to the government for taxes.'],
   ['Net pay','$140','You earned $170. After $30 in taxes, your take-home pay is $140.']]],
  ['Insurance','Insurance claim',1,[
   ['Covered repair','$900','Your policy covers this $900 repair. You still owe your deductible.'],
   ['Deductible','−$250','You pay the first $250 of this covered repair. That amount is your deductible.'],
   ['Insurer pays','$650','The insurer pays $650 of this $900 bill after you pay the $250 deductible.']]]
 ];
 const tabs='<div class="examples" role="group" aria-label="Choose a sample">'+docs.map(([label])=>'<button aria-pressed="false">'+label+'</button>').join('')+'</div>';
 const paper='<div class="stub-wrap term-paper"><div class="stub">'+
  '<div class="stub-h"><b id="doc-name"></b><span class="hand">Tap a line to decode it</span></div>'+
  '<div class="doc-lines" role="group" aria-labelledby="doc-name">'+[0,1,2].map(i=>'<button data-line="'+i+'" aria-pressed="false"></button>').join('')+'</div>'+
  '<p class="doc-note" aria-live="polite"></p></div><div class="tape"></div>'+lines+'</div>';
 main.innerHTML=spotlight('<h1>Money '+underline('glossary')+'</h1>'+search('Search '+terms.length+' terms, like APR')+tabs,paper,'vocab')+
  '<section class="wrap directory" id="directory"><div class="dir-head">'+
  '<div class="glossary-top"><h2 id="browse-title">Browse by topic</h2><button id="doc-open" class="text-btn" aria-haspopup="dialog">Examples</button></div>'+
  '<button class="text-btn" data-clear hidden>Clear search</button></div>'+
  '<div class="toolbar">'+filter(['All terms',...topics],'Glossary topics')+'<span id="count" role="status"></span></div><div class="folders wordlist"></div></section>';
 const lead=$('.vocab .lead'),sample=$('.vocab .sample'),heading=$('h1',lead),lookup=$('.lookup',lead);
 const switches=$('.examples',lead),sheet=$('.term-paper',sample),rows=all('[data-line]',sheet);
 const buttons=all('button',switches),mobile=window.matchMedia('(max-width:760px)');
 buttons.forEach((btn,j)=>btn.onclick=()=>{
  pressed(btn);
  const [,title,start,entries]=docs[j];
  $('#doc-name',sheet).textContent=title;
  rows.forEach((line,i)=>{
   const [label,amount,definition]=entries[i];
   line.innerHTML='<span>'+label+'</span><b>'+amount+'</b>';
   line.onclick=()=>{pressed(line);$('.doc-note',sheet).textContent=definition};
  });
  rows[start].click();
 });
 function openExamples(){
  modal('Money glossary','Explore examples');
  contents.append(switches,sheet);
  dialog.addEventListener('close',()=>{lead.append(switches);sample.append(sheet)},{once:true});
 }
 $('#doc-open').onclick=openExamples;
 function placeSearch(){
  if(mobile.matches){
   $('.glossary-top').prepend(heading);
   $('.dir-head').append(lookup);
  }else{
   lead.prepend(heading,lookup);
  }
 }
 placeSearch();
 mobile.addEventListener('change',placeSearch);
 const payStub=location.hash==='#pay-stub';
 buttons[payStub?1:0].click();
 if(payStub&&mobile.matches)openExamples();
 const synonyms={'Net pay (take-home)':'take home pay paycheck','Stock (share)':'equity','APR':'annual percentage rate','FICA':'social security medicare','High-yield savings account':'HYSA','Withholding':'tax withholding','Phishing':'scam','Crypto':'cryptocurrency'};
 bindList((f,q)=>{
  $('#browse-title').textContent=q?'Search results':'Browse by topic';
  $('.dir-head [data-clear]').hidden=!q;
  const filtered=terms.filter(([t,w,d])=>(!f||topics[f-1]===t)&&match(w+' '+d+' '+(synonyms[w]||''),q));
  $('#count').textContent=filtered.length+(filtered.length===1?' term':' terms');
  const node=$('.wordlist');
  node.innerHTML=topics.map(cat=>group(cat,filtered.filter(([t])=>t===cat).sort((a,b)=>a[1].localeCompare(b[1])).map(([,word,meaning,example])=>'<details '+(q&&filtered.length===1?'open':'')+'><summary>'+word+ico('plus',18)+'</summary><div class="entry"><p>'+meaning+'</p>'+(example?'<p><b>Example</b> '+example+'</p>':'')+'</div></details>'))).join('')||empty;
  node.classList.toggle('isolated',node.children.length===1);
 });
}

let toastTimer;
function say(text){let box=$('.toast');box.hidden=false;box.textContent=text;clearTimeout(toastTimer);toastTimer=setTimeout(()=>box.hidden=true,2600)}
async function copy(area,b){
 const txt=area.value.trim();if(!txt){area.focus();return}
 let ok=false;
 try{await navigator.clipboard.writeText(txt);ok=true}catch(e){area.focus();area.select();try{ok=document.execCommand('copy')}catch(e){}}
 if(!ok){area.focus();area.select();say('Text selected. Use Copy on your device.');return}
 const label=b.innerHTML;b.innerHTML=ico('check',18)+'Copied';b.disabled=true;say('Prompt copied. Paste it into your AI tool.');setTimeout(()=>{b.innerHTML=label;b.disabled=false},1800);
}
const copyLabel=ico('copy',18)+'Copy prompt';
function renderAI(){
 const prompts=all('.prompt-text',main).map(el=>({
   topic:el.id.startsWith('p-i')?'Invest':'Save', id:el.id,
   title:$('.ex-t',el.closest('details')).textContent,prompt:el.textContent
 }));
 const amounts=[100,200,500], categories=['','Invest','Save'];
 const ordered=prompts.map((item,index)=>({...item,index}))
  .sort((a,b)=>categories.indexOf(a.topic)-categories.indexOf(b.topic));
 let selected=200;
 const options=()=>amounts.map(n=>'<button data-cash="'+n+'" aria-pressed="'+(n===selected)+'">'+money(n)+'</button>').join('');
 const picker=()=>'<div role="group" aria-label="Sample income">'+options()+'</div>';
 const sample='Copy a question and paste it into your favorite AI tool.';
 main.innerHTML=spotlight(
  '<div class="tag">Ask AI</div><h1>How far can '+loop('<span id="pay">$200</span>')+' take me?</h1><div class="hours">'+picker()+'<div class="hand try">'+pencil+'Pick an amount</div></div><p class="fine">'+sample+'</p>',
  '<div class="prompt-paper"><div class="tape"></div><label for="prompt-text" class="tag">'+ico('pen',18)+' Try this prompt</label><textarea id="prompt-text" rows="3" spellcheck="false" aria-label="Editable example prompt"></textarea><div class="p-actions"><button id="reset" class="text-btn">Reset</button><button class="primary" id="copy-demo">'+copyLabel+'</button></div></div>','ai')+
 '<section class="wrap directory" id="directory"><div class="dir-head"><h2 class="ai-library">Prompt library</h2><div class="ai-mobile"><h1>Ask '+underline('AI')+'</h1><button type="button" id="ai-demo" aria-haspopup="dialog">'+ico('pen',17)+'Sample prompt</button></div>'+search('Search prompts')+'</div><div class="toolbar">'+filter(['All <span>'+prompts.length+'</span>','Investing','Saving'],'Prompt categories')+'<span id="count" role="status"></span></div><p class="privacy">'+ico('Protect',21)+'<span><b>Use made-up numbers.</b> Keep personal details, account numbers and financial documents out of AI chats. Check any advice with a trusted adult.</span></p><div class="prompts"></div></section>';
 const text=$('#prompt-text');
 function refresh(){
  $('#pay').textContent=money(selected);
  text.value='I earned '+money(selected)+' this month. Show me two ways to split it between bus fares, snacks and saving for a laptop. Make both budgets add up and explain the trade-offs.';
  all('[data-cash]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.cash)===selected));
  if($('#ai-mobile-text'))$('#ai-mobile-text').value=text.value;
 }
 function wirePicker(container){
  all('[data-cash]',container).forEach(b=>b.onclick=()=>{selected=Number(b.dataset.cash);refresh()});
 }
 wirePicker($('.ai'));refresh();$('#reset').onclick=refresh;
 $('#copy-demo').onclick=e=>copy(text,e.currentTarget);
 $('#ai-demo').onclick=()=>{
  modal('Ask AI · Sample prompt','Pick an amount',
   '<div class="hours ai-options">'+picker()+'</div><label for="ai-mobile-text">Edit the sample budget prompt</label><textarea rows="7" id="ai-mobile-text"></textarea><p class="fine">'+sample+' Use made-up numbers.</p><div class="p-actions"><button class="text-btn" id="reset-demo">Reset</button><button class="primary" id="copy-sample">'+copyLabel+'</button></div>');
  const edit=$('#ai-mobile-text');edit.value=text.value;
  edit.oninput=()=>{text.value=edit.value};
  wirePicker(contents);$('#reset-demo').onclick=refresh;
  $('#copy-sample').onclick=e=>copy(edit,e.currentTarget);
 };
 bindList((f,q)=>{
  const list=ordered.filter(({topic,title,prompt})=>(!f||categories[f]===topic)&&match([topic,topic==='Invest'?'investing':'saving',title,prompt].join(' '),q));
  $('.prompts').innerHTML=list.map(({topic,title,prompt,index})=>'<button class="prompt-card '+topic+'" data-prompt="'+index+'"><span class="topic-mini">'+ico(topic,18)+topic+'</span><strong>'+title+'</strong><span class="excerpt">'+prompt+'</span><span class="read">View prompt</span></button>').join('')||empty;
  all('[data-prompt]',main).forEach(b=>{
   const i=Number(b.dataset.prompt);
   b.id=prompts[i].id;
   b.onclick=()=>promptView(i,prompts);
  });
  $('#count').textContent=list.length+' prompt'+(list.length===1?'':'s');
 });
 if(/^#p-[is][1-6]$/.test(location.hash)) document.getElementById(location.hash.slice(1))?.click();
}

function promptView(i,prompts){
 let item=prompts[i];
 modal('Ask AI · '+item.topic,item.title,'<label class="editlabel" for="prompt-edit">Edit the example or copy it as written.</label><textarea id="prompt-edit" rows="7"></textarea><p class="fine">Use fictional examples and leave out personal information.</p><div class="p-actions"><button class="text-btn" id="restore">Reset</button><button id="copy-one" class="primary">'+copyLabel+'</button></div>');
 let el=$('#prompt-edit');el.value=item.prompt;$('#restore').onclick=()=>el.value=item.prompt;$('#copy-one').onclick=e=>{
   if(typeof gtag==='function')gtag('event','ai_prompt_copy',{prompt_id:item.id});
   copy(el,e.currentTarget);
 };
}
function renderLessons(){
 main.innerHTML=spotlight('<div class="tag">Lessons</div><h1>Money skills for '+underline('real life.')+'</h1><p class="intro">Explore how investments grow or set a savings goal.</p>',
 '<div class="memo syllabus"><div class="tape"></div><strong class="hand">What sounds useful?</strong><div>'+topics.map((t,i)=>'<button data-topic="'+(i+1)+'">'+ico(t,20)+t+'</button>').join('')+'</div></div>','study')+
 '<section class="wrap directory" id="directory"><div class="dir-head"><h2 class="desk-title">12 short lessons</h2><h1 class="phone-title">12 short '+underline('lessons')+'</h1>'+search('Search lessons')+'</div><div class="toolbar">'+filter(['All<span class="filter-extra"> lessons</span>',...topics],'Lesson topic')+'</div><div class="lessonlist folders"></div></section>';
 bindList((f,q)=>{
  let area=$('.lessonlist');
  area.innerHTML=topics.map((cat,k)=>group(cat,lessons.map(({topic,title,blurb},i)=>cat===topic&&(!f||k===f-1)&&match([cat,title,blurb].join(' '),q)?'<a class="dir-row" data-lesson-id="'+lessons[i].url.split('/')[1].split('.')[0]+'" href="'+lessons[i].url+'"><span class="tool-name">'+title+'</span><span class="tool-desc">'+blurb+'</span></a>':'').filter(Boolean))).join('')||empty;document.dispatchEvent(new Event("lessons-rendered"));area.classList.toggle('isolated',area.children.length===1);
 });
 all('[data-topic]').forEach(b=>b.onclick=()=>{$('.lookup input').value='';$('[data-filter="'+b.dataset.topic+'"]').click();$('#directory').scrollIntoView({block:'start'})});
}

const situations=[
 ['Earn','My deposit is $60 short.','You expected $400 but received $340. What would you do first?',['Check the pay stub','Assume it’s all tax'],'Compare hours and pay rate first. Next, total all the deductions. If a line is missing or unclear, ask payroll. The $60 could cover several items.',0,1,1],
 ['Protect','A stranger offers to turn $200 into $800.','The sender says the offer expires in five minutes. What would you do?',['Send $10 as a test','Block and report'],'A guaranteed windfall and a short deadline are warning signs. Keep your money and personal details private. Report the account through the app.',1,15,11],
 ['Save','My phone broke. I have $0 saved.','A repair costs $90. You can borrow a spare for a few weeks and save $15 a week. How many weeks do you need?',['Six weeks','Four weeks'],'Six deposits of $15 cover the $90 repair. If you keep saving after that, you’ll have a head start on the next unexpected cost.',0,4,5],
 ['Invest','My $500 just turned into $300.','Your investment dropped 40%. What gain would get it back to $500?',['40%','About 66.7%'],'You need to gain $200 on the $300 you have left. Divide $200 by $300 to get about 66.7%. A 40% gain would only bring you to $420.',1,13,7],
 ['Save','I want a $120 concert ticket.','There are five weeks left and you saved $20 already. What gets you there on time?',['Save $20 each week','Save $15 each week'],'The $100 gap divided by five weeks is $20 per week. Remember to include any ticket fees in a real goal.',0,3,4],
 ['Protect','The monthly payment looks cheaper.','A bike is $360 today or $35 a month for 12 months. Which costs less if there are no other fees?',['The monthly plan','The single payment'],'The monthly payments total $420. That’s $60 extra. Consider the total cost and whether you can afford either option.',1,9,9]
];
function renderScenarios(){
 const highlight=situations.findIndex(([topic])=>topic===topics[0]);
 main.innerHTML=spotlight(
  '<div class="tag">Scenarios</div><h1>What would '+underline('you')+' do?</h1><p class="intro">Try a money decision and see how it plays out.</p>',
  '<div class="memo message"><div class="tape"></div><div class="tag">'+situations[highlight][0]+' · Quick challenge</div><p>“'+situations[highlight][1]+'”</p><button class="primary" data-scene="'+highlight+'">Make a choice</button></div>','situations')+
  '<section class="wrap directory" id="directory"><div class="dir-head"><h2 class="desk-title">Everyday decisions</h2><h1 class="phone-title">Money '+underline('scenarios')+'</h1></div><div class="toolbar">'+filter(['All<span class="filter-extra"> scenarios</span>',...topics],'Scenario topic')+'</div><div class="prompts"></div></section>';
 const ordered=situations.map(([topic,title,prompt],i)=>({topic,title,prompt,i}))
  .sort((a,b)=>topics.indexOf(a.topic)-topics.indexOf(b.topic));
 bindList(f=>{
  $('.prompts').innerHTML=ordered.filter(item=>!f||item.topic===topics[f-1]).map(({topic,title,prompt,i})=>
    '<button class="prompt-card '+topic+'" data-scene="'+i+'"><span class="topic-mini">'+ico(topic,18)+topic+'</span><strong>'+title+'</strong><span class="excerpt">'+prompt+'</span><span class="read">Make a choice</span></button>').join('');
 });
}

function scenario(i){
 const [topic,title,question,choices,why,right,tool,unit]=situations[i];
 modal(topic+' · Scenario',title,'<p>'+question+'</p><div class="answers">'+choices.map((x,n)=>'<button data-decide="'+n+'">'+x+'</button>').join('')+'</div><div id="feedback" aria-live="polite"></div>');
 all('[data-decide]').forEach(b=>b.onclick=()=>{
  const ok=+b.dataset.decide===right;all('[data-decide]').forEach(t=>{t.disabled=true;t.classList.toggle('correct',+t.dataset.decide===right)});
  $('#feedback').innerHTML='<div class="result"><b>'+(ok?'Exactly.':'Think it through.')+'</b><p>'+why+'</p></div><a class="primary" href="'+toolHref(tool)+'">Try '+tools[tool][1].toLowerCase()+'</a>';
  links.innerHTML='<a href="'+lessons[unit].url+'">Read the full lesson</a>'
 });
}
$('#close').onclick=()=>dialog.close();dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
$('#sources').onclick=()=>modal('Further reading','Sources and examples','<p>These examples use fictional numbers for learning. Rates and deductions are illustrations. No information you type is sent to an AI service by this site.</p><ul class="sources">'+[
 ['lessons.html','High School Finance lessons'],
 ['https://www.irs.gov/individuals/employees/tax-withholding','IRS · Tax withholding'],
 ['https://www.investor.gov/introduction-investing/investing-basics/glossary/compound-interest','Investor.gov · Compound interest'],
 ['https://www.investor.gov/introduction-investing/investing-basics/investment-products/stocks','Investor.gov · Stocks'],
 ['https://www.consumerfinance.gov/consumer-tools/auto-loans/','CFPB · Auto loans'],
 ['https://consumer.ftc.gov/articles/how-recognize-avoid-phishing-scams','FTC · How to recognize phishing']
 ].map(([url,label])=>'<li>'+elink(url,label)+'</li>').join('')+'</ul>');
main.addEventListener('click',event=>{
 const button=event.target.closest('[data-scene]');
 if(button)scenario(Number(button.dataset.scene));
});
({tools:renderTools,glossary:renderGlossary,'ask-ai':renderAI,lessons:renderLessons,scenarios:renderScenarios})[page]();
})();
