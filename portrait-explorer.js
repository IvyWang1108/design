const stage = document.querySelector('.portrait-explorer');
if (stage) {
  const portrait = stage.querySelector('.portrait-spot');
  const torch = stage.querySelector('.explorer-torch');
  const lens = torch.querySelector('.projector-lens');
  const beam = stage.querySelector('.explorer-beam polygon');
  let x = .52, y = .46;
  const clamp = n => Math.max(0, Math.min(1, n));
  function draw() {
    const p = portrait.getBoundingClientRect(), s = stage.getBoundingClientRect();
    const tx = p.left + p.width * x, ty = p.top + p.height * y;
    portrait.style.setProperty('--light-x', x * 100 + '%');
    portrait.style.setProperty('--light-y', y * 100 + '%');
    const matrix = torch.parentNode.getScreenCTM();
    if (!matrix || !s.width || !s.height) return;
    const target = new DOMPoint(tx, ty).matrixTransform(matrix.inverse());
    const angle = Math.atan2(target.x - 155, 133 - target.y) * 180 / Math.PI;
    torch.setAttribute('transform', `rotate(${angle} 155 133)`);
    const tip = new DOMPoint(155, 101).matrixTransform(lens.getScreenCTM());
    const dx = tx - tip.x, dy = ty - tip.y;
    const distance = Math.hypot(dx, dy) || 1;
    const spread = Math.min(p.width * .19, distance * .22);
    const nx = -dy / distance, ny = dx / distance;
    const point = (a, b) => `${a - s.left},${b - s.top}`;
    beam.setAttribute('points', [
      point(tip.x + nx * 3, tip.y + ny * 3),
      point(tx + nx * spread, ty + ny * spread),
      point(tx - nx * spread, ty - ny * spread),
      point(tip.x - nx * 3, tip.y - ny * 3)
    ].join(' '));
  }
  function follow(event) {
    const r = portrait.getBoundingClientRect();
    x = clamp((event.clientX - r.left) / r.width);
    y = clamp((event.clientY - r.top) / r.height);
    draw();
  }
  portrait.addEventListener('pointermove', event => {
    if (event.pointerType !== 'touch' || event.buttons) follow(event);
  });
  portrait.addEventListener('pointerdown', follow);
  portrait.addEventListener('keydown', event => {
    const movement = {ArrowLeft:[-.08,0],ArrowRight:[.08,0],ArrowUp:[0,-.08],ArrowDown:[0,.08]}[event.key];
    if (!movement) return;
    event.preventDefault();
    x = clamp(x + movement[0]); y = clamp(y + movement[1]);
    draw();
  });
  portrait.tabIndex = 0;
  stage.classList.add('is-interactive');
  if ('ResizeObserver' in window) new ResizeObserver(draw).observe(stage);
  else window.addEventListener('resize', draw);
  draw();
}
