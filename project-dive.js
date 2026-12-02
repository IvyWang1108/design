document.querySelectorAll('.project-dive').forEach(section => {
  const svg = section.querySelector('svg');
  const rig = section.querySelector('.dive-rig');
  const rope = rig.querySelector('line');
  const claw = rig.querySelector('.dive-claw');
  const nuggets = [...svg.querySelectorAll('.dive-nugget')];
  const projects = [...section.querySelectorAll('.dive-projects a')];
  const pick = section.querySelector('.dive-pick');
  const aim = section.querySelector('.dive-aim');
  const status = section.querySelector('.dive-status');
  const result = section.querySelector('.dive-result');
  const scene = document.createElement('div');
  scene.className = 'dive-scene';
  svg.before(scene);
  scene.append(svg);
  const opened = new Set();
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const targets = nuggets.map(el => {
    const x = Number(el.dataset.x) - 300, y = Number(el.dataset.y) - 35;
    return { angle: Math.atan2(x, y) * 180 / Math.PI, distance: Math.hypot(x, y) };
  });
  const sweep = 64;
  const catchRate = .9;
  const aimOrder = targets.map((_, i) => i).sort((a, b) => targets[a].angle - targets[b].angle);
  let angle = 0, phase = 0, active = false, frame = 0, previous = 0, cast = null, chosen = 2;
  function draw(length = 35) {
    rig.setAttribute('transform', `translate(300 35) rotate(${-angle})`);
    rope.setAttribute('y2', length);
    claw.setAttribute('transform', `translate(0 ${length})`);
  }
  function highlight(index) {
    nuggets.forEach((el, i) => el.classList.toggle('in-range', i === index));
  }
  function targetInRange() {
    const remaining = aimOrder.filter(i => !opened.has(i));
    for (let slot = 0; slot < remaining.length; slot++) {
      const index = remaining[slot];
      const center = targets[index].angle;
      const left = slot === 0 ? -sweep : (targets[remaining[slot - 1]].angle + center) / 2;
      const right = slot === remaining.length - 1 ? sweep : (center + targets[remaining[slot + 1]].angle) / 2;
      if (angle >= center + (left - center) * catchRate &&
          angle <= center + (right - center) * catchRate) return index;
    }
    return -1;
  }
  function reveal(index) {
    if (index < 0) { status.textContent = 'Missed! Wait for a nugget to glow, then try again.'; return; }
    const project = projects[index];
    const name = project.textContent;
    const current = project.getAttribute('aria-current') === 'page';
    const nugget = nuggets[index];
    opened.add(index);
    nugget.classList.remove('in-range');
    nugget.classList.add('is-cracked');
    const marker = document.createElement('a');
    marker.className = 'dive-uncovered';
    marker.href = current ? '#main-content' : project.href;
    marker.textContent = name;
    marker.style.left = (Number(nugget.dataset.x) / 6) + '%';
    marker.style.top = (Number(nugget.dataset.y) / 3.2) + '%';
    scene.append(marker);
    aim.options[index].disabled = true;
    const next = nuggets.findIndex((_, i) => !opened.has(i));
    if (next < 0) {
      pick.disabled = true;
      aim.disabled = true;
    } else if (motion.matches) {
      chosen = next;
      aim.value = String(next);
      resetAim();
    }
    status.textContent = 'Gold found: ' + name + '! ' + (current ? 'This is the current case study.' : 'Select the card to open it.');
    const link = document.createElement('a');
    link.className = 'dive-card';
    link.href = current ? '#main-content' : project.href;
    const cover = document.createElement('img');
    cover.src = project.dataset.cover;
    cover.alt = '';
    const copy = document.createElement('span');
    const title = document.createElement('strong');
    title.textContent = name;
    const prompt = document.createElement('span');
    prompt.textContent = current ? 'Back to top ↑' : 'Open project →';
    copy.append(title, prompt);
    link.append(cover, copy);
    result.replaceChildren(link);
  }
  function tick(now) {
    frame = 0;
    const dt = previous ? Math.min(now - previous, 50) : 0;
    previous = now;
    if (cast) {
      cast.elapsed += dt;
      const p = Math.min(cast.elapsed / 760, 1);
      const reach = p < .5 ? p * 2 : (1 - p) * 2;
      draw(35 + (cast.distance - 35) * reach);
      if (cast.index >= 0 && p >= .5 && p < 1) {
        const x = Math.sin(angle * Math.PI / 180) * (35 + (cast.distance - 35) * reach) + 300;
        const y = Math.cos(angle * Math.PI / 180) * (35 + (cast.distance - 35) * reach) + 35;
        nuggets[cast.index].setAttribute('transform', `translate(${x} ${y})`);
      }
      if (p === 1) {
        const {index} = cast;
        if (index >= 0) {
          const el = nuggets[index];
          el.setAttribute('transform', `translate(${el.dataset.x} ${el.dataset.y})`);
        }
        cast = null;
        pick.removeAttribute('aria-disabled');
        reveal(index);
      }
    } else if (!motion.matches) {
      phase += dt / 1450;
      // A steady sweep makes catch-window width proportional to time.
      angle = (2 * Math.asin(Math.sin(phase)) / Math.PI) * sweep;
      highlight(targetInRange());
      draw();
    }
    if (cast || (active && !motion.matches)) frame = requestAnimationFrame(tick);
  }
  function resetAim() {
    aim.hidden = !motion.matches;
    if (motion.matches && !cast) {
      angle = targets[chosen].angle;
      draw();
      highlight(chosen);
    }
    if (active && !frame && (!motion.matches || cast)) frame = requestAnimationFrame(tick);
  }
  aim.addEventListener('change', () => { chosen = Number(aim.value); resetAim(); });
  pick.addEventListener('click', () => {
    if (cast) return;
    const index = motion.matches ? chosen : targetInRange();
    result.replaceChildren();
    if (motion.matches) { reveal(index); return; }
    if (index >= 0) angle = targets[index].angle;
    cast = { index, elapsed: 0, distance: index < 0 ? 155 : targets[index].distance };
    highlight(index);
    pick.setAttribute('aria-disabled', 'true');
    status.textContent = 'Lowering the claw…';
    if (!frame) frame = requestAnimationFrame(tick);
  });
  motion.addEventListener('change', resetAim);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      active = entry.isIntersecting;
      if (!active && !cast) { cancelAnimationFrame(frame); frame = 0; previous = 0; }
      resetAim();
    }).observe(svg);
  } else active = true;
  pick.hidden = false;
  resetAim();
});
