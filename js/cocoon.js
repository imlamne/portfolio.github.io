/* ═══════════════════════════════════════════════
   COCOON.JS
   Cocoon click → burst particles → butterfly reveal
═══════════════════════════════════════════════ */

(function initCocoon() {
  const cocoonMain  = document.getElementById('cocoon-main');
  const burstCtr    = document.getElementById('burst-container');
  const startPrompt = document.getElementById('start-prompt');

  let clicked = false;

  // Position the start-prompt above the glowing cocoon
  function positionPrompt() {
    const rect      = cocoonMain.getBoundingClientRect();
    const cx        = rect.left + rect.width / 2;
    const cy        = rect.top;
    const promptH   = startPrompt.offsetHeight || 88;

    startPrompt.style.left      = cx + 'px';
    startPrompt.style.top       = (cy - promptH - 12) + 'px';
    startPrompt.style.transform = 'translateX(-50%)';
    startPrompt.style.position  = 'fixed';
  }

  function spawnParticles(cx, cy) {
    const COUNT  = 38;
    const COLORS = ['#00f0ff', '#00c8e8', '#4dd8f0', '#ffffff', '#80eeff', '#b0f8ff', '#00e5d8'];

    for (let i = 0; i < COUNT; i++) {
      const p     = document.createElement('div');
      p.classList.add('burst-particle');

      const size  = 4 + Math.random() * 12;
      const angle = (i / COUNT) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
      const dist  = 60 + Math.random() * 160;
      const dx    = Math.cos(angle) * dist;
      const dy    = Math.sin(angle) * dist;
      const color = COLORS[Math.floor(Math.random() * COLORS.length)];

      p.style.cssText = `
        width: ${size}px;
        height: ${size}px;
        left: ${cx}px;
        top: ${cy}px;
        background: ${color};
        box-shadow: 0 0 ${size * 2}px ${color};
        transform: translate(-50%, -50%);
        position: fixed;
      `;

      burstCtr.appendChild(p);

      gsap.to(p, {
        x: dx,
        y: dy,
        opacity: 0,
        scale: 0.05,
        duration: 0.85 + Math.random() * 0.5,
        ease: 'power2.out',
        onComplete: () => p.remove(),
      });
    }
  }

  function handleClick() {
    if (clicked) return;
    clicked = true;

    const rect = cocoonMain.getBoundingClientRect();
    const cx   = rect.left + rect.width  / 2;
    const cy   = rect.top  + rect.height / 2;

    const tl = gsap.timeline();

    tl
      // 1. Cocoon puff
      .to(cocoonMain, {
        scale: 1.4,
        duration: 0.13,
        ease: 'power1.in',
      })
      // 2. Fade prompt
      .to(startPrompt, { opacity: 0, duration: 0.18 }, '<')
      // 3. Scatter all other cocoons + spawn particles
      .add(() => {
        spawnParticles(cx, cy);
        document.querySelectorAll('.cocoon:not(#cocoon-main)').forEach((c) => {
          gsap.to(c, {
            x: (Math.random() - 0.5) * 500,
            y: (Math.random() - 0.5) * 380,
            rotation: (Math.random() - 0.5) * 200,
            opacity: 0,
            scale: 0.3,
            duration: 0.75,
            ease: 'power2.out',
          });
        });
      })
      // 4. Main cocoon vanishes
      .to(cocoonMain, {
        scale: 0.05,
        opacity: 0,
        duration: 0.22,
        ease: 'back.in(3)',
      }, '-=0.05')
      // 5. Start music immediately on user gesture, then hand off to ButterflyAnim
      .add(() => {
        window.AudioController && window.AudioController.play();
        window.ButterflyAnim.flyAndTransition(cx, cy);
      });
  }

  function init() {
    positionPrompt();
    window.addEventListener('resize', positionPrompt);

    // Stagger cocoons in
    gsap.from('.cocoon', {
      opacity: 0,
      scale: 0.35,
      duration: 0.65,
      stagger: { each: 0.07, from: 'random' },
      ease: 'back.out(1.6)',
      delay: 0.35,
    });

    gsap.from('#start-prompt', {
      opacity: 0,
      y: -10,
      duration: 0.75,
      ease: 'power2.out',
      delay: 1.2,
    });

    cocoonMain.addEventListener('click', handleClick);
  }

  window.CocoonController = { init };
})();
