/**
 * Hiệu ứng pháo giấy (confetti) nhẹ bằng HTML5 Canvas — không cần thư viện ngoài.
 */
window.launchConfetti = (function () {
  const COLORS = ["#FF6B6B", "#FFD166", "#06D6A0", "#118AB2", "#FF9F1C", "#F15BB5"];
  let canvas = null;
  let ctx = null;
  let particles = [];
  let rafId = null;

  function ensureCanvas() {
    if (canvas) return;
    canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.position = "fixed";
    canvas.style.inset = "0";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.pointerEvents = "none";
    canvas.style.zIndex = "200";
    document.body.appendChild(canvas);
    ctx = canvas.getContext("2d");
    resize();
    window.addEventListener("resize", resize);
  }

  function resize() {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawn(count) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    for (let i = 0; i < count; i++) {
      const fromLeft = i % 2 === 0;
      const angle = (fromLeft ? -Math.PI * 0.28 : -Math.PI * 0.72) + (Math.random() - 0.5) * 0.55;
      const speed = 7 + Math.random() * 8;
      particles.push({
        x: fromLeft ? w * 0.12 : w * 0.88,
        y: h * 0.62,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2,
        size: 6 + Math.random() * 6,
        color: COLORS[i % COLORS.length],
        rotation: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.28,
        shape: Math.random() > 0.45 ? "rect" : "circle",
        life: 0,
        maxLife: 110 + Math.floor(Math.random() * 55)
      });
    }
  }

  function step() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    particles = particles.filter((p) => p.life < p.maxLife);

    particles.forEach((p) => {
      p.life += 1;
      p.vy += 0.22; // trọng lực nhẹ
      p.vx *= 0.99;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.spin;

      const alpha = Math.max(0, 1 - Math.max(0, p.life - p.maxLife * 0.65) / (p.maxLife * 0.35));
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      if (p.shape === "rect") {
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.38, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });

    if (particles.length > 0) {
      rafId = requestAnimationFrame(step);
    } else {
      rafId = null;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  return function fire(count = 95) {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    ensureCanvas();
    spawn(count);
    if (!rafId) {
      rafId = requestAnimationFrame(step);
    }
  };
})();
