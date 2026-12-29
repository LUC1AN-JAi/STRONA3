(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const behavior = () => reduced.matches ? 'auto' : 'smooth';

  document.querySelectorAll('.project').forEach(project => {
    const cover = project.querySelector('.project-cover');
    const panel = project.querySelector('.project-detail');
    const close = project.querySelector('.close-detail');
    const title = project.querySelector('.project-title').textContent.trim();
    const label = cover.querySelector('.cover-overlay span');

    function setOpen(open) {
      project.classList.toggle('open', open);
      panel.inert = !open;
      cover.setAttribute('aria-expanded', String(open));
      cover.setAttribute('aria-label', (open ? 'Zamknij projekt: ' : 'Otwórz projekt: ') + title);
      label.textContent = open ? 'ZAMKNIJ PROJEKT −' : 'OTWÓRZ PROJEKT +';
    }

    function closeAndReturn() {
      // Return to the cover before collapsing a potentially long description.
      cover.focus({ preventScroll: true });
      cover.scrollIntoView({ behavior: 'instant', block: 'center' });
      setOpen(false);
    }

    cover.addEventListener('click', () => setOpen(!project.classList.contains('open')));
    close.addEventListener('click', closeAndReturn);
    project.addEventListener('keydown', event => {
      if (event.key === 'Escape' && project.classList.contains('open')) {
        event.preventDefault();
        closeAndReturn();
      }
    });
  });

  // Prevent an invisible control from receiving keyboard focus.
  const topButton = document.getElementById('topButton');
  function updateTopButton() {
    const box = topButton.getBoundingClientRect();
    const covered = innerWidth <= 1100 && [box.top + 2, box.bottom - 2].some(y =>
      document.elementsFromPoint(box.left + 5, y).some(el => el !== topButton && el.closest('a,button:not(#topButton)'))
    );
    const visible = window.scrollY > 500 && !covered;
    topButton.classList.toggle('visible', visible);
    topButton.tabIndex = visible ? 0 : -1;
    topButton.setAttribute('aria-hidden', String(!visible));
  }
  window.addEventListener('scroll', updateTopButton, { passive: true });
  window.addEventListener('pageshow', updateTopButton);
  window.addEventListener('resize', updateTopButton);
  document.addEventListener('transitionend', event => {
    if (event.propertyName === 'grid-template-rows') updateTopButton();
  });
  updateTopButton();
  topButton.addEventListener('click', () => {
    const start = document.querySelector('.landing-logo');
    start.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: behavior() });
  });
})();

// Full-screen viewer, scoped to the current project or model.
(() => {
  const viewer = document.querySelector('#viewer');
  const image = viewer.querySelector('img');
  const [close, prev, next] = viewer.querySelectorAll('button');
  const caption = viewer.querySelector('span');
  let group, index, touch;
  function show(step) {
    index = (index + step + group.length) % group.length;
    const source = group[index].querySelector('img');
    image.src = source.src;
    image.alt = source.alt;
    caption.textContent = (group.length > 1 ? (index + 1) + ' / ' + group.length + '   ·   ' : '') + source.alt.replace(/ · \d+$/, '');
    prev.disabled = next.disabled = group.length < 2;
  }
  document.querySelectorAll('.zoom').forEach(link => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || !viewer.showModal) return;
      event.preventDefault();
      group = Array.from(link.closest('.object-group, .detail-paper').querySelectorAll('.zoom'));
      index = group.indexOf(link);
      show(0);
      viewer.showModal();
    });
  });
  close.onclick = () => viewer.close();
  prev.onclick = () => show(-1);
  next.onclick = () => show(1);
  viewer.addEventListener('click', e => { if (e.target === viewer) viewer.close(); });
  viewer.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') show(-1);
    if (e.key === 'ArrowRight') show(1);
  });
  image.addEventListener('touchstart', e => { touch = e.touches.length === 1 ? e.touches[0] : null; }, {passive:true});
  image.addEventListener('touchend', e => {
    if (!touch) return;
    const dx = e.changedTouches[0].clientX - touch.clientX;
    const dy = e.changedTouches[0].clientY - touch.clientY;
    if (Math.abs(dx) > Math.max(50, Math.abs(dy)*1.6)) show(dx < 0 ? 1 : -1);
    touch = null;
  }, {passive:true});
})();
