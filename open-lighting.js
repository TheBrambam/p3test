// Keyboard shortcuts for all four demos.
const demoPages = {'1':'lighting.html','2':'materials.html','3':'effects.html','4':'show.html'};
window.addEventListener('keydown', e => {
  if (!Object.hasOwn(demoPages,e.key) || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
  if (e.target instanceof Element && e.target.closest('input,textarea,select,[contenteditable]')) return;
  window.open(new URL(demoPages[e.key], document.baseURI).href, '_blank', 'noopener');
});
