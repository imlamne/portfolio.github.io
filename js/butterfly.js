/* ═══════════════════════════════════════════════
   BUTTERFLY.JS
   Orchestrates cocoon → flight → transition → blossom landing.
   Also handles: typewriter reveal, blossom sway, badge float.
═══════════════════════════════════════════════ */

(function initButterfly() {
  const screenLoading = document.getElementById('screen-loading');
  const screenAbout   = document.getElementById('screen-about');
  const threeCanvas   = document.getElementById('three-canvas');

  // ═══════════════════════════════════════════
  //  TYPEWRITER HELPERS
  // ═══════════════════════════════════════════

  /* Wraps every text character inside .summary-block <p> tags
     with <span class="ty-c"> so they can be revealed progressively.
     Returns an ordered array of the created spans.                  */
  function prepareSummaryChars(block) {
    const chars = [];
    function processNode(node) {
      if (node.nodeType === 3) { // TEXT_NODE
        const text = node.textContent;
        if (!text) return;
        const newSpans = [...text].map(ch => {
          const sp = document.createElement('span');
          sp.textContent = ch;
          sp.className = 'ty-c';
          return sp;
        });
        const frag = document.createDocumentFragment();
        newSpans.forEach(sp => frag.appendChild(sp));
        node.parentNode.replaceChild(frag, node);
        chars.push(...newSpans);
      } else if (node.nodeType === 1) { // ELEMENT_NODE
        [...node.childNodes].forEach(child => processNode(child));
      }
    }
    block.querySelectorAll('p').forEach(p => {
      [...p.childNodes].forEach(child => processNode(child));
    });
    return chars;
  }

  /* Reveals chars sequentially at ~170 chars/sec.
     Shows a blinking cursor while typing, removes it when done. */
  function revealChars(chars) {
    if (!chars.length) return;

    // Add cursor after last paragraph
    const cursor = document.createElement('span');
    cursor.className = 'ty-cursor';
    cursor.textContent = '▮';
    const lastP = [...document.querySelectorAll('.summary-block p')].pop();
    if (lastP) lastP.appendChild(cursor);

    let i = 0;
    const CHUNK  = 5;  // chars revealed per tick
    const DELAY  = 28; // ms  →  ~178 chars/sec

    function tick() {
      if (i >= chars.length) {
        if (cursor.parentNode) cursor.parentNode.removeChild(cursor);
        return;
      }
      const end = Math.min(i + CHUNK, chars.length);
      while (i < end) chars[i++].style.opacity = '1';
      setTimeout(tick, DELAY);
    }
    tick();
  }

  // ═══════════════════════════════════════════
  //  MAIN TRANSITION
  // ═══════════════════════════════════════════

  function flyAndTransition(startX, startY) {
    const W = window.innerWidth;
    const H = window.innerHeight;

    if (threeCanvas) gsap.to(threeCanvas, { opacity: 1, duration: 0.3, overwrite: 'auto' });

    // Fly butterfly to UPPER-RIGHT — safely away from all content text
    if (window.ButterflyThree) {
      window.ButterflyThree.startCocoonFlight(startX, startY, W * 0.84, H * 0.14, 2.8);
    }

    gsap.timeline({ onComplete: startAboutScreen })
      .to({}, { duration: 2.8 })
      .to(screenLoading, { opacity: 0, duration: 0.75, ease: 'power2.inOut' }, '-=0.25')
      .add(() => {
        screenAbout.classList.add('active');
        screenLoading.style.pointerEvents = 'none';
        window.AmbientFloaters && window.AmbientFloaters.start();
        window.AboutDataStream && window.AboutDataStream.start();
      })
      .to(screenAbout, { opacity: 1, duration: 0.75, ease: 'power2.inOut' }, '-=0.5');
  }

  // ═══════════════════════════════════════════
  //  ABOUT SCREEN ENTRANCE
  // ═══════════════════════════════════════════

  function startAboutScreen() {
    const summaryBlock = document.querySelector('.summary-block');
    // Pre-wrap characters BEFORE the block animates in so chars are invisible inside
    const tyChars = summaryBlock ? prepareSummaryChars(summaryBlock) : [];

    gsap.timeline()
      .from('.name-block', { opacity: 0, y: 36, duration: 0.65, ease: 'power2.out' })
      // Summary block slides up; text inside is invisible (ty-c opacity:0)
      .from('.summary-block', { y: 28, duration: 0.65, ease: 'power2.out' }, '-=0.35')
      .from('.links-block',   { opacity: 0, y: 16, duration: 0.45, ease: 'power2.out' }, '-=0.3')
      .from('.blossom-wrapper', { opacity: 0, scale: 0.82, duration: 0.9, ease: 'back.out(1.5)' }, '-=0.5')
      .from('.petal-group', {
        opacity: 0, scale: 0, svgOrigin: '250 250',
        duration: 0.5, stagger: 0.1, ease: 'back.out(1.8)',
      }, '-=0.45')
      .from('.flower-center',      { opacity: 0, scale: 0, svgOrigin: '250 250', duration: 0.42, ease: 'back.out(2)' }, '-=0.2')
      .from('.petal-labels-layer', { opacity: 0, duration: 0.4, ease: 'power2.out' }, '-=0.1')
      .add(() => {
        // ─── Blossom sway — gentle pendulum around bottom-center ───
        gsap.to('.blossom-wrapper', {
          rotation: 2.8,
          transformOrigin: '50% 98%',
          duration: 4.0,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1,
        });

        // ─── LinkedIn badge float + glow pulse ───
        gsap.to('.linkedin-badge', {
          y: -5,
          duration: 2.4,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1,
          delay: 0.4,
        });

        // ─── Start petal sway (existing) ───
        window.CherryBlossom && window.CherryBlossom.startPetalSway();

        // ─── Typewriter for summary ───
        if (tyChars.length) setTimeout(() => revealChars(tyChars), 350);

        // ─── Butterfly lands on blossom (right side — far from text) ───
        if (window.ButterflyThree) {
          const wrapper = document.getElementById('blossom-wrapper');
          if (wrapper) {
            const r  = wrapper.getBoundingClientRect();
            const bx = r.left + r.width  * 0.50;
            const by = r.top  + r.height * 0.44;
            setTimeout(() => window.ButterflyThree.landOnBlossom(bx, by), 500);
          } else {
            setTimeout(() => window.ButterflyThree.startAmbientRoam(), 550);
          }
        }
      }, '-=0.05');
  }

  window.ButterflyAnim = { flyAndTransition };
})();
