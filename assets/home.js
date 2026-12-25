'use strict';
(() => {
  const parents = document.getElementById('parents');
  let highlightTimer;

  function followLink() {
    const target = document.getElementById(location.hash.slice(1));
    clearTimeout(highlightTimer);
    parents.classList.toggle('highlight', target === parents);
    if (target === parents) {
      parents.focus({preventScroll:true});
      highlightTimer = setTimeout(() => parents.classList.remove('highlight'), 2000);
    } else if (target?.matches('details.topic')) {
      target.open = true;
      target.scrollIntoView({block:'nearest'});
    }
  }

  // A second visit to the same fragment doesn't fire hashchange.
  document.querySelector('.home-links a[href="#parents"]').addEventListener('click', () => {
    if (location.hash === '#parents') followLink();
  });
  window.addEventListener('hashchange', followLink);
  followLink();
})();
