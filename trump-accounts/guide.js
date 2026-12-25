'use strict';
(() => {
 const all=(selector,root=document)=>[...root.querySelectorAll(selector)];

 // Detail sheets use native dialog focus handling and Escape.
 all('[data-open]').forEach(btn=>{
   const dialog=document.getElementById('sheet-'+btn.dataset.open);
   btn.setAttribute('aria-haspopup','dialog');
   btn.addEventListener('click',()=>{dialog.showModal();dialog.scrollTop=0});
   dialog.querySelector('.close').onclick=()=>dialog.close();
   dialog.onclick=e=>{
     if(e.target!==dialog)return;
     const box=dialog.getBoundingClientRect();
     if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)dialog.close();
   };
 });

 // The same calculator appears in both the How it works sheet and the FAQ.
 const annualLimit = 500000;      // 2026, in cents
 const employerExclusion = 250000; // Per employee, in cents
 const usd=cents=>(cents/100).toLocaleString('en-US',{style:'currency',currency:'USD',minimumFractionDigits:cents%100?2:0});
 const groups=all('.calculator');
 function render(group){
   const inputs=all('input',group);
   const out=group.querySelector('output');
   const err=group.querySelector('[data-error]');
   if(inputs.some(i=>!i.validity.valid)){
     out.textContent='Check both amounts';
     err.textContent='Use $0 to $999,999 with up to two decimal places.';
     return;
   }
   const [other,employer]=inputs.map(i=>Math.round(i.valueAsNumber*100));
   const left=annualLimit-other-employer;
   out.textContent=left<0?usd(-left)+' over the limit':left===0?'Annual limit reached':usd(left)+' left for 2026';
   err.textContent=employer>employerExclusion?'Above $2,500, check the per-employee tax exclusion. The annual limit still includes the deposit.':'';
 }
 groups.forEach(group=>{
   render(group);
   group.addEventListener('input',()=>{
     for(const other of groups){
       if(group!==other)all('input',other).forEach((el,i)=>el.value=all('input',group)[i].value);
       render(other);
     }
   });
 });
})();

// FAQ controls and deadline examples.
(() => {
  const questions = [...document.querySelectorAll('#questions > details')];
  const toggle = document.querySelector('#expand');
  const allOpen = () => questions.every(question => question.open);
  function refresh() {
    toggle.textContent = allOpen() ? 'Collapse all' : 'Expand all';
  }
  toggle.addEventListener('click', () => {
    const open = !allOpen();
    questions.forEach(question => {question.open = open;});
    refresh();
  });
  questions.forEach(question => question.addEventListener('toggle',refresh));

  const years = document.querySelectorAll('[data-born]');
  years.forEach(button => button.addEventListener('click', () => {
    const year = Number(button.dataset.born);
    years.forEach(other => other.setAttribute('aria-pressed',String(button === other)));
    document.getElementById('last').textContent = 'Dec 31, '+(year+17);
    document.getElementById('birthday').textContent = 'The teen turns 18 in '+(year+18)+'.';
  }));
})();
