/* ═══════════════════════════════════════════════
   MAIN.JS — Bootstrap + Music
   Plays assets/outbreaker.mp3 (Hinkik – Outbreaker)
═══════════════════════════════════════════════ */

(function bootstrap() {

  // ── Audio Controller — file-based player ─────
  window.AudioController = (function () {
    let audio   = null;
    let muted   = false;
    let started = false;

    const toggle  = document.getElementById('audio-toggle');
    const iconOn  = document.getElementById('audio-icon-on');
    const iconOff = document.getElementById('audio-icon-off');

    // ── Play: load assets/outbreaker.mp3 ─────────
    // Place "Hinkik – Outbreaker.mp3" in assets/ folder.
    // Falls back to synthesized piano if the file is missing.
    function play() {
      if (started) return;
      started = true;

      audio = new Audio('assets/outbreaker.mp3');
      audio.loop   = true;
      audio.volume = 0;

      // Test if file is reachable before calling play()
      audio.addEventListener('canplaythrough', function onReady() {
        audio.removeEventListener('canplaythrough', onReady);
        audio.play().then(function () {
          var v = 0;
          var id = setInterval(function () {
            v = Math.min(0.50, v + 0.010);
            audio.volume = v;
            if (v >= 0.50) clearInterval(id);
          }, 60);
        }).catch(function () { fallbackSynth(); });
      }, { once: true });

      audio.addEventListener('error', function () {
        console.info('%c🎵 Add "assets/outbreaker.mp3" (Hinkik – Outbreaker) to enable music.',
          'color:#00e8ff;font-size:13px');
        fallbackSynth();
      }, { once: true });

      // Start loading
      audio.load();
    }

    // ── Synthesized piano fallback ─────────────
    function fallbackSynth() {
      try {
        var actx   = new (window.AudioContext || window.webkitAudioContext)();
        var master = actx.createGain();
        master.gain.setValueAtTime(0, actx.currentTime);
        master.gain.linearRampToValueAtTime(0.55, actx.currentTime + 2.0);
        master.connect(actx.destination);

        var BPM = 92, Q = 60 / BPM;
        var score = [
          [0,440,.5,.5],[.5,523.25,.5,.45],[1,587.33,.5,.5],[1.5,659.26,1,.55],
          [2.5,523.25,.5,.45],[3,440,1,.5],[4,392,.5,.4],[4.5,440,.5,.45],
          [5,523.25,1,.5],[6,587.33,.5,.5],[6.5,659.26,.5,.55],[7,784,1,.6],
        ];
        var dur = 8 * Q;

        function schedNote(freq, when, d, vol) {
          var o = actx.createOscillator(), g = actx.createGain();
          o.type = 'triangle'; o.frequency.value = freq;
          g.gain.setValueAtTime(0, when);
          g.gain.linearRampToValueAtTime(vol, when + 0.01);
          g.gain.exponentialRampToValueAtTime(0.001, when + d + 0.5);
          o.connect(g); g.connect(master);
          o.start(when); o.stop(when + d + 0.6);
        }

        function scheduleLoop(offset) {
          score.forEach(function(n) { schedNote(n[0], offset + n[1]*Q, n[2]*Q, n[3]*0.6); });
          setTimeout(function() { scheduleLoop(offset + dur); }, (dur - 0.5) * 1000);
        }
        scheduleLoop(actx.currentTime + 0.1);

        // Hook mute to synth master
        var _setMuted = setMuted;
        setMuted = function(val) {
          muted = val;
          if (iconOn && iconOff) {
            iconOn.style.display  = val ? 'none' : '';
            iconOff.style.display = val ? '' : 'none';
          }
          master.gain.cancelScheduledValues(actx.currentTime);
          master.gain.linearRampToValueAtTime(val ? 0 : 0.55, actx.currentTime + 0.4);
        };
      } catch(e) { /* audio not available */ }
    }

    function setMuted(value) {
      muted = value;
      if (iconOn && iconOff) {
        iconOn.style.display  = muted ? 'none' : '';
        iconOff.style.display = muted ? '' : 'none';
      }
      if (!audio) return;
      if (muted) {
        audio.volume = 0;
      } else {
        audio.volume = 0.55;
      }
    }

    if (toggle) toggle.addEventListener('click', function () { setMuted(!muted); });

    return { play };
  })();

  // ── Experience scroll reveal ──────────────
  function initExperienceReveal() {
    const screenAbout = document.getElementById('screen-about');
    const entries     = document.querySelectorAll('.exp-entry');
    if (!entries.length || !screenAbout) return;

    const observer = new IntersectionObserver(
      (items) => {
        items.forEach((item) => {
          if (item.isIntersecting) {
            item.target.classList.add('revealed');
            observer.unobserve(item.target);
          }
        });
      },
      { root: screenAbout, threshold: 0.1, rootMargin: '0px 0px -20px 0px' }
    );

    entries.forEach((el) => observer.observe(el));
  }

  // ── Init modules ─────────────────────────
  window.MatrixRain.start();
  window.CocoonController.init();
  window.CherryBlossom.init();
  initExperienceReveal();

  const screenLoading = document.getElementById('screen-loading');
  screenLoading.style.pointerEvents = 'all';
  gsap.to(screenLoading, { opacity: 1, duration: 0.7, delay: 0.1 });

})();
