document.querySelectorAll('[data-year]').forEach(el=>el.textContent=new Date().getFullYear());
(() => {
 const intro = document.querySelector('.water-intro');
 if (!intro) return;
 const rail = document.querySelector('.rail');
 const motion = matchMedia('(prefers-reduced-motion: reduce)');
 function updateIntro() {
   const rect = intro.getBoundingClientRect();
   const distance = Math.max(0, -rect.top);
   const progress = Math.min(1, distance / Math.max(1, rect.height * .65));
   intro.style.setProperty('--ocean-scroll', motion.matches ? '0px' : distance * .42 + 'px');
   intro.style.setProperty('--copy-scroll', motion.matches ? '0px' : distance + 'px');
   intro.style.setProperty('--copy-opacity', motion.matches ? '1' : String(1 - progress));
   intro.style.setProperty('--cue-opacity', String(Math.max(0, 1 - distance / 140)));
   const t = Math.max(0, Math.min(1, -rect.bottom / 140));
   const reveal = t * t * (3 - 2 * t);
   const active = motion.matches ? t < 1 : t === 0;
   rail.style.setProperty('--rail-reveal', motion.matches ? Number(!active) : reveal);
   rail.style.setProperty('--rail-drift', motion.matches ? '0px' : (1 - reveal) * -12 + 'px');
   document.body.classList.toggle('intro-active', active);
   rail.inert = active;
 }
 let queued = false;
 function scheduleIntro() {
   if (queued) return;
   queued = true;
   requestAnimationFrame(() => { queued = false; updateIntro(); });
 }
 addEventListener('scroll', scheduleIntro, {passive:true});
 addEventListener('resize', scheduleIntro);
 motion.addEventListener('change', scheduleIntro);
 updateIntro();
})();
(() => {
 const waves = [...document.querySelectorAll('.wave-art, .name-wave')];
 if (!waves.length) return;
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 let pending = false;
 function draw() {
   pending = false;
   waves.forEach(wave => {
     const rect = wave.getBoundingClientRect();
     const shift = reduced.matches ? 0 : Math.max(-40, Math.min(40, (innerHeight / 2 - rect.top - rect.height / 2) * .075));
     wave.style.setProperty('--wave-shift', shift + 'px');
   });
 }
 function schedule() {
   if (!pending) { pending = true; requestAnimationFrame(draw); }
 }
 addEventListener('scroll', schedule, {passive:true});
 addEventListener('resize', schedule);
 reduced.addEventListener('change', schedule);
 draw();
})();

document.querySelectorAll('.rail nav a').forEach(link => {
 const preview = link.querySelector('.rail-preview');
 if (!preview) return;
 const rail = link.closest('.rail');
 function place(x, y) {
   const inset = 12, gap = 20;
   const w = preview.offsetWidth, h = preview.offsetHeight;
   const r = rail.getBoundingClientRect();
   const left = x + gap + w <= innerWidth - inset ? x + gap : x - gap - w;
   const top = y - h / 2;
   preview.style.setProperty('--preview-x', Math.max(inset, Math.min(left, innerWidth - w - inset)) - r.left - rail.clientLeft + 'px');
   preview.style.setProperty('--preview-y', Math.max(inset, Math.min(top, innerHeight - h - inset)) - r.top - rail.clientTop + 'px');
 }
 function besideLink() {
   const r = link.getBoundingClientRect();
   place(r.right, r.top + r.height / 2);
 }
 function besidePointer(event) {
   if (event.pointerType !== 'touch') place(event.clientX, event.clientY);
 }
 link.addEventListener('pointerenter', besidePointer);
 link.addEventListener('pointermove', besidePointer);
 link.addEventListener('focus', besideLink);
 window.addEventListener('resize', () => { if (link.matches(':hover, :focus-visible')) besideLink(); });
});
