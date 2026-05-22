/* ═══════════════════════════════════════════════
   CHERRY-BLOSSOM.JS
   Petal interactions, modal, ambient floaters, data stream
═══════════════════════════════════════════════ */

(function initCherryBlossom() {

  // ── Petal content data ──────────────────────
  const PETAL_DATA = [
    {
      icon: '⚙️',
      title: 'Backend Developer',
      subtitle: '3 Years · Production Systems',
      body: `
        <p>Shipped backend systems for real enterprise clients — finance, construction, building management — where downtime has consequences. Close enough to the product layer to see where technical decisions quietly break user experience.</p>
        <ul>
          <li>APIs and microservices across multiple production domains</li>
          <li>Translated ambiguous requirements into backend logic alongside PMs and stakeholders</li>
        </ul>
      `,
      tags: [
        { label: 'Golang',      cls: 'tag-blue'   },
        { label: 'Java',        cls: 'tag-blue'   },
        { label: 'SQL',         cls: 'tag-blue'   },
        { label: 'REST API',    cls: 'tag-yellow' },
        { label: 'Redis',       cls: 'tag-yellow' },
        { label: 'RabbitMQ',    cls: 'tag-blue'   },
      ],
    },
    {
      icon: '📊',
      title: 'Data Analysis',
      subtitle: 'Current Focus · Building Toward',
      body: `
        <p>Most analysts can run queries. Fewer know which question is worth asking first.</p>
        <p>My edge: three years reading user flows and watching where requirements broke down trained a pattern recognition that pure analysts rarely develop. I don't just surface data — I pressure-test what it means.</p>
        <ul>
          <li>Behavioral analysis, cohort tracking, funnel diagnostics — focused on decisions, not dashboards</li>
          <li>Translating insight into language that actually changes priorities</li>
        </ul>
      `,
      tags: [
        { label: 'Python',      cls: 'tag-blue'   },
        { label: 'SQL',         cls: 'tag-blue'   },
        { label: 'Pandas',      cls: 'tag-blue'   },
        { label: 'Power BI',    cls: 'tag-yellow' },
        { label: 'A/B Testing', cls: 'tag-pink'   },
      ],
    },
    {
      icon: '🎯',
      title: 'Product Owner',
      subtitle: 'Vision · Execution',
      body: `
        <p>Good POs write backlogs. Great POs know which features to kill.</p>
        <p>At LocaMate, I owned the full product loop — user scenario mapping, requirement definition, sprint coordination — while staying close enough to the backend to catch technical debt before it became product debt.</p>
        <ul>
          <li>Roadmap grounded in user pain points, not feature requests</li>
          <li>Shipped with intention, not just velocity</li>
        </ul>
      `,
      tags: [
        { label: 'Agile / Scrum', cls: 'tag-pink'   },
        { label: 'OKR',           cls: 'tag-pink'   },
        { label: 'Jira',          cls: 'tag-yellow' },
        { label: 'User Story',    cls: 'tag-pink'   },
        { label: 'Roadmapping',   cls: 'tag-yellow' },
      ],
    },
    {
      icon: '🤖',
      title: 'AI & Emerging Tech',
      subtitle: 'Exploration · Applied',
      body: `
        <p>AI is only as useful as the judgment behind it.</p>
        <p>I'm not chasing the hype — I'm exploring where AI genuinely removes noise so humans can focus on what matters: better decisions, clearer insight, deeper understanding of behavior.</p>
        <ul>
          <li>Using LLMs and AI agents to augment product and data workflows — not replace the thinking</li>
          <li>Applying AI to surface patterns that manual analysis would miss or arrive at too late</li>
          <li>Most interested in the human side: how intelligent systems shape behavior, and what that means for coaching</li>
        </ul>
      `,
      tags: [
        { label: 'LLM',           cls: 'tag-blue'   },
        { label: 'Prompt Eng.',   cls: 'tag-blue'   },
        { label: 'AI Agents',     cls: 'tag-blue'   },
        { label: 'Automation',    cls: 'tag-yellow' },
        { label: 'ChatGPT / API', cls: 'tag-yellow' },
      ],
    },
    {
      icon: '🌸',
      title: 'My Journey',
      subtitle: 'Systems → Products → People',
      body: `
        <p>I didn't stumble into this direction. I traced it.</p>
        <p>Systems taught me how invisible infrastructure shapes every decision. Products taught me that the most important questions aren't technical. Now data — because understanding people at scale runs through evidence, not assumption.</p>
        <p>I know what I'm good at. I know where I'm going. And I know exactly why.</p>
      `,
      tags: [
        { label: 'Deliberate Path', cls: 'tag-pink'   },
        { label: 'Growth Mindset',  cls: 'tag-pink'   },
        { label: 'Coaching',        cls: 'tag-yellow' },
      ],
    },
  ];

  // ── Modal DOM refs ──────────────────────────
  const modal      = document.getElementById('petal-modal');
  const closeBtn   = document.getElementById('petal-modal-close');
  const iconEl     = modal.querySelector('.petal-modal-icon');
  const titleEl    = modal.querySelector('.petal-modal-title');
  const subtitleEl = modal.querySelector('.petal-modal-subtitle');
  const bodyEl     = modal.querySelector('.petal-modal-body');
  const tagsEl     = modal.querySelector('.petal-modal-tags');

  function openModal(index) {
    const data = PETAL_DATA[index];
    if (!data) return;
    iconEl.textContent     = data.icon;
    titleEl.textContent    = data.title;
    subtitleEl.textContent = data.subtitle;
    bodyEl.innerHTML       = data.body;
    tagsEl.innerHTML       = data.tags.map(t => `<span class="tag ${t.cls}">${t.label}</span>`).join('');
    modal.setAttribute('aria-hidden', 'false');
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  // ── Petal + Label hover/click ───────────────
  function bindPetals() {
    const SVG_ORIGIN = '250 250';
    document.querySelectorAll('.petal-group').forEach((group) => {
      const idx      = parseInt(group.dataset.petal, 10);
      const labelGrp = document.querySelector(`.petal-label-group[data-label="${idx}"]`);

      group.addEventListener('mouseenter', () => {
        gsap.to(group, { scale: 1.14, svgOrigin: SVG_ORIGIN, duration: 0.28, ease: 'power2.out', overwrite: 'auto' });
        if (labelGrp) {
          labelGrp.classList.add('hovered');
          gsap.to(labelGrp, { scale: 1.18, svgOrigin: SVG_ORIGIN, duration: 0.28, ease: 'power2.out', overwrite: 'auto' });
        }
      });

      group.addEventListener('mouseleave', () => {
        gsap.to(group, { scale: 1, svgOrigin: SVG_ORIGIN, duration: 0.32, ease: 'power2.out', overwrite: 'auto' });
        if (labelGrp) {
          labelGrp.classList.remove('hovered');
          gsap.to(labelGrp, { scale: 1, svgOrigin: SVG_ORIGIN, duration: 0.32, ease: 'power2.out', overwrite: 'auto' });
        }
      });

      group.addEventListener('click', () => {
        gsap.timeline()
          .to(group, { scale: 1.22, svgOrigin: SVG_ORIGIN, duration: 0.13, ease: 'power1.in' })
          .to(group, { scale: 1,    svgOrigin: SVG_ORIGIN, duration: 0.30, ease: 'back.out(2.2)' });
        if (labelGrp) {
          gsap.timeline()
            .to(labelGrp, { scale: 1.22, svgOrigin: SVG_ORIGIN, duration: 0.13, ease: 'power1.in' })
            .to(labelGrp, { scale: 1,    svgOrigin: SVG_ORIGIN, duration: 0.30, ease: 'back.out(2.2)' });
        }
        openModal(idx);
      });

      if (labelGrp) {
        labelGrp.style.cursor = 'pointer';
        labelGrp.addEventListener('click', () => {
          openModal(idx);
          gsap.timeline()
            .to(group, { scale: 1.22, svgOrigin: SVG_ORIGIN, duration: 0.13, ease: 'power1.in' })
            .to(group, { scale: 1,    svgOrigin: SVG_ORIGIN, duration: 0.30, ease: 'back.out(2.2)' });
        });
        labelGrp.addEventListener('mouseenter', () => {
          gsap.to(group, { scale: 1.14, svgOrigin: SVG_ORIGIN, duration: 0.28, ease: 'power2.out', overwrite: 'auto' });
          labelGrp.classList.add('hovered');
          gsap.to(labelGrp, { scale: 1.18, svgOrigin: SVG_ORIGIN, duration: 0.28, ease: 'power2.out', overwrite: 'auto' });
        });
        labelGrp.addEventListener('mouseleave', () => {
          gsap.to(group, { scale: 1, svgOrigin: SVG_ORIGIN, duration: 0.32, ease: 'power2.out', overwrite: 'auto' });
          labelGrp.classList.remove('hovered');
          gsap.to(labelGrp, { scale: 1, svgOrigin: SVG_ORIGIN, duration: 0.32, ease: 'power2.out', overwrite: 'auto' });
        });
      }
    });
  }

  // ── Ambient petal sway ──────────────────────
  function startPetalSway() {
    document.querySelectorAll('.petal-group').forEach((group, i) => {
      gsap.to(group, {
        rotation: `+=${i % 2 === 0 ? 2.2 : -2.2}`,
        svgOrigin: '250 250',
        duration: 2.8 + i * 0.4,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
      });
    });
  }

  // ── Mini SVG butterfly floaters ────────────
  function startButterflyFloaters() {
    const container = document.getElementById('petal-floaters');
    if (!container) return;

    const NS = 'http://www.w3.org/2000/svg';
    const COLORS = ['#e87aff', '#ff88cc', '#cc88ff', '#ff66ee', '#aa88ff', '#ff99dd'];

    function spawnButterfly() {
      const wrapper = document.createElement('div');
      wrapper.classList.add('floater-bfly-wrapper');

      const svg = document.createElementNS(NS, 'svg');
      svg.classList.add('floater-bfly-svg');
      // ViewBox: wide enough for all 4 wings; center at (0,0)
      svg.setAttribute('viewBox', '-15 -13 30 27');
      svg.setAttribute('xmlns', NS);

      const col = COLORS[Math.floor(Math.random() * COLORS.length)];

      // ── Upper left wing (large, rounded arc going up-left) ──
      const ul = document.createElementNS(NS, 'path');
      ul.setAttribute('d', 'M0,-1 C-2,-7 -11,-11 -13,-6 C-14,-1 -9,5 -4,3 C-2,2 0,1 0,-1Z');
      ul.setAttribute('fill', col);
      ul.setAttribute('opacity', '0.88');

      // ── Upper right wing ──
      const ur = document.createElementNS(NS, 'path');
      ur.setAttribute('d', 'M0,-1 C2,-7 11,-11 13,-6 C14,-1 9,5 4,3 C2,2 0,1 0,-1Z');
      ur.setAttribute('fill', col);
      ur.setAttribute('opacity', '0.88');

      // ── Lower left wing (smaller, tapered/triangular, pointing down) ──
      const ll = document.createElementNS(NS, 'path');
      ll.setAttribute('d', 'M0,2 C-2,5 -9,10 -10,7 C-10,4 -6,1 -2,2Z');
      ll.setAttribute('fill', col);
      ll.setAttribute('opacity', '0.62');

      // ── Lower right wing ──
      const lr = document.createElementNS(NS, 'path');
      lr.setAttribute('d', 'M0,2 C2,5 9,10 10,7 C10,4 6,1 2,2Z');
      lr.setAttribute('fill', col);
      lr.setAttribute('opacity', '0.62');

      // ── Body (vertical ellipse at center) ──
      const body = document.createElementNS(NS, 'ellipse');
      body.setAttribute('cx', '0'); body.setAttribute('cy', '0');
      body.setAttribute('rx', '1.0'); body.setAttribute('ry', '7');
      body.setAttribute('fill', '#ffffff'); body.setAttribute('opacity', '0.60');

      // Draw order: lower wings behind upper wings
      svg.appendChild(ll); svg.appendChild(lr);
      svg.appendChild(ul); svg.appendChild(ur);
      svg.appendChild(body);
      wrapper.appendChild(svg);

      const left  = Math.random() * 100;
      const dur   = 9 + Math.random() * 7;
      const delay = Math.random() * 2.5;
      const drift = -130 + Math.random() * 260;
      const size  = 14 + Math.random() * 12;

      wrapper.style.left  = left + 'vw';
      wrapper.style.top   = (5 + Math.random() * 78) + 'vh';
      wrapper.style.setProperty('--drift-x', `${drift}px`);
      wrapper.style.animationDuration = `${dur}s`;
      wrapper.style.animationDelay    = `${delay}s`;

      svg.style.width  = `${size}px`;
      svg.style.height = `${size * 0.85}px`;
      svg.style.animationDuration = `${0.65 + Math.random() * 0.55}s`;
      svg.style.animationDelay    = `${Math.random() * 0.3}s`;

      container.appendChild(wrapper);
      setTimeout(() => wrapper.remove(), (dur + delay) * 1000 + 900);
    }

    setInterval(spawnButterfly, 600);
    for (let i = 0; i < 12; i++) spawnButterfly();
  }

  // ── About screen data stream canvas ────────
  /* ═══════════════════════════════════════════════
     DATA BREAKTHROUGH BACKGROUND
     3-layer canvas effect:
       1. Matrix rain  — base columns, 3 tiers (slow / normal / SURGE)
       2. Burst events — data chars explode from random screen points
       3. Scan lines   — bright horizontal sweeps cut across the screen
  ═══════════════════════════════════════════════ */
  function startDataStream() {
    const canvas = document.getElementById('about-data-canvas');
    if (!canvas || !canvas.getContext) return;
    canvas.classList.add('visible');

    const ctx = canvas.getContext('2d');

    // Character palette: code chars + Japanese katakana + binary
    const CHARS = '01アイウエオカサタナハマ{}[]<>/\\#@!?ABCDEFabcdef0123456789';

    const COL_W   = 20;   // column pitch (px)
    const ROW_H   = 16;   // char spacing (px)

    let W, H, columns, particles = [], scanLines = [];
    let burstCooldown = 0, scanCooldown = 0;

    // ── Resize ──────────────────────────────────
    function resize() {
      W = canvas.width  = window.innerWidth;
      H = canvas.height = window.innerHeight;
      buildColumns();
    }

    // ── Column factory ───────────────────────────
    function randomCol(colIdx, init) {
      const roll = Math.random();
      const isSurge  = roll < 0.08;  // 8%  — blazing white/cyan, long, fast
      const isAccent = roll < 0.22;  // +14% — bright cyan, medium speed

      const speed = isSurge  ? 7  + Math.random() * 9
                  : isAccent ? 2.5 + Math.random() * 3
                             : 0.6 + Math.random() * 1.8;
      const len   = isSurge  ? 28 + Math.floor(Math.random() * 20)
                  : isAccent ? 12 + Math.floor(Math.random() * 14)
                             : 6  + Math.floor(Math.random() * 10);

      // Color: [r, g, b, headOpacity, tailOpacityMax]
      const color = isSurge  ? [220, 255, 255, 0.96, 0.55]
                  : isAccent ? [0,   220, 255, 0.28, 0.14]
                             : Math.random() > 0.72
                               ? [160, 60,  255, 0.18, 0.09]  // purple accent
                               : [0,   200, 255, 0.18, 0.10]; // standard cyan

      return {
        x:     colIdx * COL_W,
        y:     init ? Math.random() * H : -(len * ROW_H + Math.random() * 80),
        speed, len, color,
        surge: isSurge,
      };
    }

    function buildColumns() {
      const n = Math.ceil(W / COL_W) + 1;
      columns = Array.from({ length: n }, (_, i) => randomCol(i, true));
    }

    // ── Burst: data chars erupt from a point ──────
    function createBurst(bx, by) {
      const count = 28 + Math.floor(Math.random() * 28);
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const spd   = 1.8 + Math.random() * 7;
        const isCyan = Math.random() > 0.3;
        particles.push({
          x: bx, y: by,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd,
          life:  1.0,
          decay: 0.010 + Math.random() * 0.018,
          ch:   CHARS[Math.floor(Math.random() * CHARS.length)],
          size: 10 + Math.floor(Math.random() * 10),
          r: isCyan ? 0   : 200,
          g: isCyan ? 230 : 255,
          b: 255,
        });
      }
    }

    // ── Scan line: bright horizontal slash ────────
    function createScan() {
      scanLines.push({
        y:     -4,
        speed: 7 + Math.random() * 8,
        alpha: 0.28 + Math.random() * 0.28,
      });
    }

    // ── Draw loop ────────────────────────────────
    function draw() {
      requestAnimationFrame(draw);

      // Ghost trail — pure black fades older chars.
      // In mix-blend-mode:screen, black = fully transparent → only neon glow visible.
      ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
      ctx.fillRect(0, 0, W, H);

      // ── Matrix columns ──
      columns.forEach(function (col, i) {
        const [r, g, b, headA, tailAMax] = col.color;
        for (let j = 0; j < col.len; j++) {
          const cy = col.y - j * ROW_H;
          if (cy < -ROW_H || cy > H + ROW_H) continue;
          const alpha = j === 0
            ? headA * (0.85 + Math.random() * 0.15)
            : Math.max(0, (1 - j / col.len) * tailAMax);
          ctx.globalAlpha = alpha;
          ctx.font = col.surge ? 'bold 15px monospace' : '13px monospace';
          ctx.fillStyle = `rgb(${r},${g},${b})`;
          ctx.fillText(CHARS[Math.floor(Math.random() * CHARS.length)], col.x, cy);
        }
        ctx.globalAlpha = 1;

        col.y += col.speed;
        if (col.y - col.len * ROW_H > H) {
          const next = randomCol(i, false);
          next.x = i * COL_W; // keep horizontal slot
          columns[i] = next;
        }
      });

      // ── Burst particles ──
      ctx.globalAlpha = 1;
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x  += p.vx; p.vx *= 0.955;
        p.y  += p.vy; p.vy *= 0.955;
        p.life -= p.decay;
        if (p.life <= 0) { particles.splice(i, 1); continue; }
        ctx.globalAlpha = p.life * 0.88;
        ctx.fillStyle   = `rgb(${p.r},${p.g},${p.b})`;
        ctx.font = `${p.size}px monospace`;
        ctx.fillText(p.ch, p.x, p.y);
      }
      ctx.globalAlpha = 1;

      // ── Scan lines ──
      for (let i = scanLines.length - 1; i >= 0; i--) {
        const sl = scanLines[i];
        sl.y += sl.speed;
        if (sl.y > H + 6) { scanLines.splice(i, 1); continue; }
        const g = ctx.createLinearGradient(0, sl.y - 3, 0, sl.y + 4);
        g.addColorStop(0,   'rgba(0,240,255,0)');
        g.addColorStop(0.5, `rgba(0,240,255,${sl.alpha})`);
        g.addColorStop(1,   'rgba(0,240,255,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, sl.y - 3, W, 7);
      }

      // ── Periodic events ──
      burstCooldown--;
      if (burstCooldown <= 0) {
        burstCooldown = 200 + Math.floor(Math.random() * 160); // ~3-6 s at 60fps
        createBurst(Math.random() * W, Math.random() * H);
      }

      scanCooldown--;
      if (scanCooldown <= 0) {
        scanCooldown = 320 + Math.floor(Math.random() * 220); // ~5-9 s
        createScan();
      }
    }

    resize();
    window.addEventListener('resize', resize);
    burstCooldown = 80;  // first burst sooner (80 frames ≈ 1.3 s)
    scanCooldown  = 160; // first scan at ~2.7 s
    draw();
  }

  // ── Close modal ─────────────────────────────
  closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

  // ── Public API ──────────────────────────────
  window.AmbientFloaters = { start: startButterflyFloaters };
  window.AboutDataStream = { start: startDataStream };

  function init() { bindPetals(); }

  window.CherryBlossom = { init, startPetalSway };
})();
