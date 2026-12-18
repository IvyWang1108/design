(() => {
  const trigger = document.getElementById('yogurt-trigger');
  const gallery = document.getElementById('yogurt-gallery');
  if (!trigger || !gallery) return;
  const pages = [...gallery.querySelectorAll('.yogurt-photos figure')];
  const prev = gallery.querySelector('#book-prev');
  const next = gallery.querySelector('#book-next');
  const play = gallery.querySelector('#book-play');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const last = pages.length - 2;
  let first = 0, timer, turns = [];

  function autoplay(on) {
    clearInterval(timer);
    timer = on ? setInterval(() => show(first + 2), 2600) : null;
    play.textContent = on ? 'Pause' : first === last ? 'Replay' : 'Play';
  }

  function show(target, animate = true) {
    turns.forEach(turn => turn.cancel());
    turns = [];
    const forward = target > first;
    const front = pages[first + (forward ? 1 : 0)];
    const back = pages[target + (forward ? 0 : 1)];
    first = target;
    pages.forEach((page, i) => {
      page.hidden = i !== first && i !== first + 1;
      page.setAttribute('aria-hidden', String(page.hidden));
    });
    prev.disabled = first === 0;
    next.disabled = first === last;
    gallery.querySelector('#book-position').textContent = `Spread ${first / 2 + 1} of ${pages.length / 2}`;
    if (next.disabled || !timer) autoplay(false);
    if (!animate || reduced.matches) return;

    // Keep the old spread underneath the two faces of the turning sheet.
    const under = pages[first + (forward ? -2 : 3)];
    under.hidden = front.hidden = false;
    const angle = forward ? -180 : 180;
    const options = { duration: 820, easing: 'cubic-bezier(.36,.08,.2,1)', fill: 'both' };
    turns = [front, back].map((page, i) => page.animate([
      { transform: 'rotateY(' + (i ? -angle : 0) + 'deg)', zIndex: 2 },
      { transform: 'rotateY(' + (i ? 0 : angle) + 'deg)', zIndex: 2 }
    ], options));
    turns[0].onfinish = () => {
      under.hidden = front.hidden = true;
      turns.forEach(turn => turn.cancel());
      turns = [];
    };
  }

  trigger.addEventListener('click', () => {
    show(0, false);
    gallery.showModal();
    gallery.scrollTop = 0;
    document.body.classList.add('yogurt-open');
    autoplay(!reduced.matches);
  });
  prev.onclick = () => { autoplay(false); show(first - 2); };
  next.onclick = () => { autoplay(false); show(first + 2); };
  play.onclick = () => {
    if (first === last) show(0, false);
    autoplay(!timer);
  };
  gallery.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') next.click();
    if (event.key === 'ArrowLeft') prev.click();
  });
  reduced.addEventListener('change', () => autoplay(false));
  gallery.querySelector('#yogurt-close').onclick = () => gallery.close();
  gallery.addEventListener('close', () => {
    autoplay(false);
    document.body.classList.remove('yogurt-open');
    trigger.focus({preventScroll:true});
  });
  gallery.addEventListener('click', event => {
    const rect = gallery.getBoundingClientRect();
    if (event.target === gallery && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) gallery.close();
  });
})();
