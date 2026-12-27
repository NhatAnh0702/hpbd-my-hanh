/**
 * Hiệu ứng pháo giấy dịu dàng bằng HTML5 Canvas (60fps, thuần JS, không CDN).
 */
window.launchConfetti = (function () {
  const PALETTE = [
    "#f2b8b5", // hồng đào phấn
    "#f4d28b", // vàng champagne ấm
    "#a8d5c2", // xanh xô thơm dịu
    "#b7d5e8", // xanh sương nhạt
    "#e9c5d9", // tím phấn nhẹ
    "#fff4e0"  // kem sáng
  ];

  let canvas = null;
  let ctx = null;
  let particles = [];
  let rafId = null;

  function prefersReducedMotion() {
    return Boolean(
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  function ensureCanvas() {
    if (canvas) return;
    canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText =
      "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:260;";
    document.body.appendChild(canvas);
    ctx = canvas.getContext("2d");
    resize();
    window.addEventListener("resize", resize, { passive: true });
  }

  function resize() {
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawn(count) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const originY = Math.min(h * 0.56, 460);

    for (let i = 0; i < count; i++) {
      const side = i % 3;
      const startX =
        side === 0 ? w * 0.5 : side === 1 ? w * 0.24 : w * 0.76;
      const spreadAngle =
        side === 0
          ? -Math.PI / 2 + (Math.random() - 0.5) * 1.15
          : side === 1
            ? -Math.PI * 0.32 + (Math.random() - 0.5) * 0.6
            : -Math.PI * 0.68 + (Math.random() - 0.5) * 0.6;

      const speed = 5.2 + Math.random() * 6.8;
      particles.push({
        x: startX + (Math.random() - 0.5) * 40,
        y: originY + (Math.random() - 0.5) * 24,
        vx: Math.cos(spreadAngle) * speed,
        vy: Math.sin(spreadAngle) * speed - 1.2,
        w: 5 + Math.random() * 6,
        h: 3 + Math.random() * 4,
        color: PALETTE[i % PALETTE.length],
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.2,
        wobble: Math.random() * Math.PI * 2,
        wobbleSpeed: 0.08 + Math.random() * 0.06,
        shape: Math.random() > 0.35 ? "petal" : "dot",
        life: 0,
        maxLife: 130 + Math.floor(Math.random() * 60)
      });
    }
  }

  function tick() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);

    particles = particles.filter((p) => p.life < p.maxLife && p.y < h + 40);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.life += 1;
      p.wobble += p.wobbleSpeed;
      p.vx *= 0.988;
      p.vx += Math.sin(p.wobble) * 0.06;
      p.vy += 0.14;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vRot;

      const fadeStart = p.maxLife * 0.62;
      const alpha =
        p.life <= fadeStart
          ? 0.92
          : Math.max(0, 0.92 * (1 - (p.life - fadeStart) / (p.maxLife - fadeStart)));

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;

      if (p.shape === "petal") {
        const scaleY = 0.45 + Math.abs(Math.cos(p.wobble)) * 0.55;
        ctx.scale(1, scaleY);
        ctx.beginPath();
        ctx.roundRect(-p.w / 2, -p.h / 2, p.w, p.h, 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.h * 0.65, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    if (particles.length > 0) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = null;
      ctx.clearRect(0, 0, w, h);
    }
  }

  return function fire(count = 88) {
    if (prefersReducedMotion()) return;
    ensureCanvas();
    spawn(count);
    if (!rafId) rafId = requestAnimationFrame(tick);
  };
})();
