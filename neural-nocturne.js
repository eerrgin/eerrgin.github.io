/* E-CORE ambient particle field. No dependencies; respects reduced motion. */
(() => {
  const hero = document.querySelector(".arrival-hero");
  if (!hero || hero.dataset.ecoreReady) return;
  hero.dataset.ecoreReady = "true";
  const core = document.createElement("div");
  core.className = "ecore-core";
  core.setAttribute("aria-hidden", "true");
  core.innerHTML = '<i class="ecore-orbit"></i><i class="ecore-orbit"></i><i class="ecore-orbit"></i><i class="ecore-sphere"></i><i class="ecore-crosshair"></i>';
  hero.append(core);
  const readout = document.createElement("div");
  readout.className = "ecore-readout";
  readout.setAttribute("aria-hidden", "true");
  readout.innerHTML = '<span>NEURAL NOCTURNE / E-CORE</span><strong>FIELD SYSTEM · ONLINE</strong><span>ISTANBUL / 41.0°N 28.9°E</span><a href="https://commons.wikimedia.org/wiki/File:Haydarpa%C5%9Fa_gece.jpg" target="_blank" rel="noopener noreferrer" style="color:rgba(190,195,190,.62);font:8px/1.5 ui-monospace,monospace;letter-spacing:.08em;text-decoration:none">PHOTO: BERKHANTR · CC BY-SA 4.0</a>';
  hero.append(readout);
  const canvas = document.createElement("canvas");
  canvas.className = "ecore-canvas";
  canvas.setAttribute("aria-hidden", "true");
  hero.append(canvas);
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const small = matchMedia("(max-width: 760px)").matches;
  let w = 0, h = 0, raf = 0, particles = [];
  const count = small ? 34 : 72;
  const resize = () => {
    const rect = hero.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    w = rect.width; h = rect.height;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    particles = Array.from({length:count}, (_,i) => ({x:Math.random()*w,y:Math.random()*h,
      r:.45+Math.random()*1.25,vx:(Math.random()-.5)*.12,vy:(Math.random()-.5)*.12,
      green:i%9===0,phase:Math.random()*6.28}));
    draw(0);
  };
  const draw = (time) => {
    ctx.clearRect(0,0,w,h);
    for (const p of particles) {
      if (!reduce) { p.x += p.vx; p.y += p.vy; p.phase += .012;
        if(p.x<0)p.x=w;if(p.x>w)p.x=0;if(p.y<0)p.y=h;if(p.y>h)p.y=0; }
      const alpha = .25 + (Math.sin(p.phase)+1)*.22;
      ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
      ctx.fillStyle = p.green ? 'rgba(171,255,145,'+(alpha*.8)+')' : 'rgba(255,65,82,'+alpha+')';ctx.fill();
    }
    if (!reduce && document.visibilityState === "visible") raf = requestAnimationFrame(draw);
  };
  const observer = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting && !reduce) { cancelAnimationFrame(raf); raf=requestAnimationFrame(draw); }
    else cancelAnimationFrame(raf);
  });
  observer.observe(hero);
  new ResizeObserver(resize).observe(hero);
  resize();
  hero.addEventListener("pointermove", e => {
    if (matchMedia("(pointer: fine)").matches) {
      const r=hero.getBoundingClientRect();
      hero.style.setProperty("--ecore-x", ((e.clientX-r.left)/r.width*100)+"%");
      hero.style.setProperty("--ecore-y", ((e.clientY-r.top)/r.height*100)+"%");
    }
  }, {passive:true});
})();
