document.querySelectorAll('.project-dive').forEach(section => {
  const svg = section.querySelector('svg');
  const rig = svg.querySelector('.dive-rig');
  const scraps = [...svg.querySelectorAll('.dive-nugget')];
  const projects = [...section.querySelectorAll('.dive-projects a')];
  const status = section.querySelector('.dive-status');
  const result = section.querySelector('.dive-result');
  const scene = document.createElement('div');
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'dive-trigger';
  trigger.setAttribute('aria-label', 'Scan the waterbed for a surprise project');
  const indicator = document.createElement('button');
  const display = document.createElement('div');
  display.className = 'dive-display';
  scene.className = 'dive-scene';
  indicator.type = 'button';
  indicator.className = 'dive-indicator portfolio-action';
  svg.before(scene);
  display.append(indicator, result);
  section.querySelector('.dive-intro').append(display);
  scene.append(svg, trigger);

  const offsets = [[-28, 8, -16], [-15, -7, 24], [11, -7, -27], [28, 10, 18], [0, 15, -7]];
  const positions = scraps.map((el, i) => {
    const [dx, dy, rotation] = offsets[i % offsets.length];
    const x = 300 + dx, y = 175 + dy;
    el.setAttribute('transform', `translate(${x} ${y}) rotate(${rotation})`);
    el.querySelector('text')?.remove();
    return { x, y, rotation };
  });
  const eligible = scraps.map((_, i) => i).filter(i => {
    const project = projects[i];
    return project && project.getAttribute('aria-current') !== 'page' &&
      new URL(project.href).pathname !== location.pathname;
  });
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let casting = false;
  let hovered = false;
  let focused = false;
  let last = -1;

  function updateIndicator() {
    indicator.hidden = result.childElementCount > 0;
    indicator.setAttribute('aria-disabled', String(casting));
    const ready = hovered || focused;
    scene.classList.toggle('is-ready', ready && !casting);
    scene.classList.toggle('is-casting', casting);
    indicator.textContent = casting ? 'Scanning scrap…' :
      ready ? 'Detector ready · activate to scan' : 'Activate to scan';
  }

  function draw(x = 300, y = 101, tilt = 0) {
    rig.setAttribute('transform', `translate(${x} ${y}) rotate(${tilt})`);
  }

  function reveal(index) {
    const project = projects[index];
    const name = project.textContent;
    status.textContent = 'Scrap recovered: ' + name + '. Select the card to open it.';

    const link = document.createElement('a');
    link.className = 'dive-card';
    link.href = project.href;
    const cover = document.createElement('img');
    cover.src = project.dataset.cover;
    cover.alt = '';
    const copy = document.createElement('span');
    const title = document.createElement('strong');
    title.textContent = name;
    const prompt = document.createElement('span');
    prompt.className = 'portfolio-action portfolio-action--compact';
    prompt.textContent = 'Open project';
    copy.append(title, prompt);
    link.append(cover, copy);
    result.replaceChildren(link);
  }

  function drop() {
    if (casting || !eligible.length) return;
    const fromIndicator = document.activeElement === indicator;
    const pool = eligible.length > 1 ? eligible.filter(i => i !== last) : eligible;
    const index = pool[Math.floor(Math.random() * pool.length)];
    last = index;
    const { x, y, rotation } = positions[index];
    let lifted;
    casting = true;
    result.replaceChildren();
    trigger.setAttribute('aria-disabled', 'true');
    status.textContent = 'Lowering the detector…';
    updateIndicator();

    function finish() {
      lifted?.remove();
      reveal(index);
      draw();
      casting = false;
      trigger.removeAttribute('aria-disabled');
      updateIndicator();
      if (fromIndicator && document.activeElement === document.body) result.querySelector('a')?.focus();
    }

    if (motion.matches) { finish(); return; }
    let start;
    function tick(now) {
      start ??= now;
      const progress = Math.min((now - start) / 960, 1);
      const travel = progress < .5 ? progress * 2 : (1 - progress) * 2;
      const eased = travel * travel * (3 - 2 * travel);
      const coilX = 300 + (x - 300) * eased;
      const coilY = 101 + (y - 9 - 101) * eased;
      draw(coilX, coilY, -8 * eased);
      if (progress >= .5) {
        if (!lifted) {
          lifted = scraps[index].cloneNode(true);
          svg.append(lifted);
        }
        lifted.setAttribute('transform', `translate(${coilX} ${coilY + 9}) rotate(${rotation})`);
      }
      if (progress < 1) requestAnimationFrame(tick);
      else finish();
    }
    requestAnimationFrame(tick);
  }

  scene.addEventListener('pointerenter', () => { hovered = true; updateIndicator(); });
  scene.addEventListener('pointerleave', () => { hovered = false; updateIndicator(); });
  trigger.addEventListener('click', drop);
  indicator.addEventListener('click', drop);
  trigger.addEventListener('focus', () => { focused = true; updateIndicator(); });
  trigger.addEventListener('blur', () => { focused = false; updateIndicator(); });
  updateIndicator();
});
