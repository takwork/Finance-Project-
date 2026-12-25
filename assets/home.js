'use strict';
(() => {
  const list = document.querySelector('.home-tabs');
  const tabs = [...list.querySelectorAll('[role=tab]')];
  const intro = document.getElementById('home-intro');
  const lessonIntro = intro.textContent;

  function select(id) {
    for (const tab of tabs) {
      const panel = document.getElementById(tab.getAttribute('aria-controls'));
      const active = panel.id === id;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      panel.hidden = !active;
    }
    intro.textContent = id === 'parents' ? 'Explore account options for your teen.' : lessonIntro;
  }

  function followLink() {
    const target = document.getElementById(location.hash.slice(1));
    select(target?.id === 'parents' ? 'parents' : 'lessons');
    if (target?.matches('details.topic')) {
      target.open = true;
      target.scrollIntoView({block:'nearest'});
    }
  }

  tabs.forEach((tab, index) => {
    const id = tab.getAttribute('aria-controls');
    const panel = document.getElementById(id);
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    tab.addEventListener('click', () => {
      select(id);
      history.replaceState(history.state, '', '#' + id);
    });
    tab.addEventListener('keydown', event => {
      const next = {ArrowLeft:1-index, ArrowRight:1-index, Home:0, End:1}[event.key];
      if (next === undefined) return;
      event.preventDefault();
      tabs[next].focus();
      tabs[next].click();
    });
  });
  list.hidden = false;
  window.addEventListener('hashchange', followLink);
  followLink();
})();
