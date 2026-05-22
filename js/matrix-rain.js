/* ═══════════════════════════════════════════════
   MATRIX-RAIN.JS
   Blue falling data characters on canvas
═══════════════════════════════════════════════ */

(function initMatrixRain() {
  const canvas = document.getElementById('matrix-canvas');
  const ctx = canvas.getContext('2d');

  // Characters: mix of numbers, code symbols, and katakana for aesthetic
  const CHARS =
    '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz' +
    '{}[]<>|/\\@#$%^&*+=~;:.,!?_-' +
    'ｦｧｨｩｪｫｬｭｮｯｰｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ';

  const FONT_SIZE = 15;
  const COLORS = [
    '#00f0ff', '#00c8e8', '#0095b8',   // cyan family
    '#c040ff', '#9b00ff', '#e040ff',   // purple/violet family
    '#00e8c8', '#4dd8f0',              // teal
  ];
  const BRIGHT = '#ffffff';

  let columns = [];
  let animId;

  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
    const colCount = Math.floor(canvas.width / FONT_SIZE);

    // preserve existing columns, pad/trim as needed
    while (columns.length < colCount) {
      columns.push({
        y: Math.random() * -canvas.height,
        speed: 0.8 + Math.random() * 1.4,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        opacity: 0.4 + Math.random() * 0.5,
        length: 8 + Math.floor(Math.random() * 18),
        chars: [],
        timer: 0,
        interval: 2 + Math.floor(Math.random() * 4),
      });
    }
    columns.length = colCount;
  }

  function draw() {
    // Fade trail
    ctx.fillStyle = 'rgba(5, 10, 20, 0.18)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.font = `${FONT_SIZE}px monospace`;

    columns.forEach((col, i) => {
      col.timer++;

      // Update one random char in the column tail each interval
      if (col.timer >= col.interval) {
        col.timer = 0;
        col.chars.unshift(CHARS[Math.floor(Math.random() * CHARS.length)]);
        if (col.chars.length > col.length) col.chars.pop();
      }

      const x = i * FONT_SIZE;

      col.chars.forEach((ch, j) => {
        const charY = col.y - j * FONT_SIZE;
        if (charY < 0 || charY > canvas.height) return;

        const alpha = (1 - j / col.length) * col.opacity;

        if (j === 0) {
          // Leading bright character
          ctx.fillStyle = BRIGHT;
          ctx.shadowBlur = 10;
          ctx.shadowColor = '#00f0ff';
        } else {
          ctx.fillStyle = col.color;
          ctx.shadowBlur = 4;
          ctx.shadowColor = col.color;
          ctx.globalAlpha = alpha;
        }

        ctx.fillText(ch, x, charY);
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
      });

      // Move column down
      col.y += col.speed;

      // Reset when fully off screen
      if (col.y - col.length * FONT_SIZE > canvas.height) {
        col.y = -FONT_SIZE * (2 + Math.random() * 8);
        col.speed = 0.8 + Math.random() * 1.4;
        col.color = COLORS[Math.floor(Math.random() * COLORS.length)];
        col.opacity = 0.4 + Math.random() * 0.5;
        col.length = 8 + Math.floor(Math.random() * 18);
        col.chars = [];
      }
    });

    animId = requestAnimationFrame(draw);
  }

  function start() {
    resize();
    draw();
  }

  function stop() {
    if (animId) cancelAnimationFrame(animId);
  }

  window.addEventListener('resize', resize);
  window.MatrixRain = { start, stop };
})();
