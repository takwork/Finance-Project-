'use strict';
// Reopen the topic when returning from one of the sample lessons.
(() => {
  function openTopic() {
    const topic = document.getElementById(location.hash.slice(1));
    if (topic && topic.matches('details.topic')) {
      topic.open = true;
      topic.scrollIntoView({block:'nearest'});
    }
  }
  window.addEventListener('hashchange', openTopic);
  openTopic();
})();
