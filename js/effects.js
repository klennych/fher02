/**
 * Visual Canvas Effects:
 * - Starry night skies (Password Gate, Moonlight, Ending)
 * - Falling roses, hearts & sparkles on Signature Screen
 * - Interactive Flower Garden (blooming roses, pink tulips, sunflowers, butterflies, petals, fireflies)
 * - Desktop cursor heart/sparkle trail
 * - Celebration confetti hearts & petals burst
 */
window.LoveEffects = (function () {
  const INK = '#3D2B2E';

  function drawMiniHeart(ctx, x, y, s, color, alpha = 1, rot = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.35);
    ctx.bezierCurveTo(-s * 0.6, -s * 0.15, -s * 0.55, -s * 0.75, 0, -s * 0.38);
    ctx.bezierCurveTo(s * 0.55, -s * 0.75, s * 0.6, -s * 0.15, 0, s * 0.35);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawSparkle(ctx, x, y, size, color, alpha = 1, rot = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.lineTo(Math.cos(a) * size, Math.sin(a) * size);
      ctx.lineTo(Math.cos(a + Math.PI / 4) * size * 0.28, Math.sin(a + Math.PI / 4) * size * 0.28);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function initStarfieldCanvas(canvas, opts = {}) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const starCount = opts.stars || 130;
    const heartCount = opts.hearts || 26;
    const fireflyCount = opts.fireflies || 22;
    let w = 0;
    let h = 0;
    let stars = [];
    let hearts = [];
    let fireflies = [];
    let petals = [];
    let shootingStars = [];
    let bokeh = [];
    let tick = 0;

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width || window.innerWidth;
      h = rect.height || window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      stars = Array.from({ length: starCount }, (_, i) => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 0.9 + Math.random() * 2.4,
        sparkle: i % 5 === 0,
        phase: Math.random() * Math.PI * 2,
        speed: 0.02 + Math.random() * 0.04,
      }));
      hearts = Array.from({ length: heartCount }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        s: 7 + Math.random() * 12,
        vy: 0.35 + Math.random() * 0.65,
        vx: (Math.random() - 0.5) * 0.35,
        rot: (Math.random() - 0.5) * 0.4,
        alpha: 0.25 + Math.random() * 0.55,
        col: ['#ff78ac', '#ff9ec7', '#ffc9e2', '#e4b8ff'][Math.floor(Math.random() * 4)],
      }));
      fireflies = Array.from({ length: fireflyCount }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.7,
        vy: (Math.random() - 0.5) * 0.6,
        phase: Math.random() * Math.PI * 2,
        r: 2 + Math.random() * 2.4,
      }));
      petals = Array.from({ length: 18 }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vy: 0.45 + Math.random() * 0.7,
        vx: 0.25 + Math.random() * 0.35,
        rot: Math.random() * Math.PI * 2,
        s: 5 + Math.random() * 5,
        col: Math.random() > 0.5 ? '#ff9bc4' : '#e0c2ff',
      }));
      bokeh = Array.from({ length: 7 }, (_, i) => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 70 + Math.random() * 95,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.2,
        col: i % 2 === 0 ? 'rgba(255, 130, 195, 0.08)' : 'rgba(155, 175, 255, 0.09)',
      }));
    }

    resize();
    window.addEventListener('resize', resize);

    function spawnShootingStar() {
      shootingStars.push({
        x: Math.random() * w * 0.8 + w * 0.1,
        y: Math.random() * h * 0.35,
        vx: 6 + Math.random() * 4,
        vy: 2.5 + Math.random() * 2,
        life: 1,
      });
    }

    function frame() {
      tick++;
      ctx.clearRect(0, 0, w, h);

      // Soft drifting aurora bokeh glows
      for (const b of bokeh) {
        b.x += b.vx;
        b.y += b.vy;
        if (b.x < -120) b.x = w + 120;
        if (b.x > w + 120) b.x = -120;
        if (b.y < -120) b.y = h + 120;
        if (b.y > h + 120) b.y = -120;
        const g = ctx.createRadialGradient(b.x, b.y, 4, b.x, b.y, b.r);
        g.addColorStop(0, b.col);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Twinkling stars + 4-point sparkles
      for (const s of stars) {
        s.phase += s.speed;
        const a = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(s.phase));
        if (s.sparkle) {
          drawSparkle(ctx, s.x, s.y, s.r * 2.8, '#fff7bf', a, s.phase * 0.4);
        } else {
          ctx.fillStyle = `rgba(255, 246, 205, ${a})`;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Occasional shooting stars
      if (tick % 115 === 0) spawnShootingStar();
      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const st = shootingStars[i];
        st.x += st.vx;
        st.y += st.vy;
        st.life -= 0.025;
        if (st.life <= 0) {
          shootingStars.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = st.life;
        const grad = ctx.createLinearGradient(st.x, st.y, st.x - st.vx * 10, st.y - st.vy * 10);
        grad.addColorStop(0, '#fff9d6');
        grad.addColorStop(1, 'rgba(255, 200, 235, 0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(st.x, st.y);
        ctx.lineTo(st.x - st.vx * 10, st.y - st.vy * 10);
        ctx.stroke();
        ctx.restore();
      }

      // Glowing fireflies
      for (const f of fireflies) {
        f.x += f.vx;
        f.y += f.vy;
        f.phase += 0.06;
        if (f.x < 0) f.x = w;
        if (f.x > w) f.x = 0;
        if (f.y < 0) f.y = h;
        if (f.y > h) f.y = 0;
        const a = 0.25 + 0.75 * Math.abs(Math.sin(f.phase));
        ctx.fillStyle = `rgba(255, 236, 130, ${a})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Floating petals
      for (const p of petals) {
        p.y += p.vy;
        p.x += p.vx + Math.sin(p.y * 0.02) * 0.4;
        p.rot += 0.03;
        if (p.y > h + 20) {
          p.y = -18;
          p.x = Math.random() * w;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = 0.55;
        ctx.fillStyle = p.col;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.s, p.s * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Floating hearts
      for (const ht of hearts) {
        ht.y -= ht.vy;
        ht.x += ht.vx + Math.sin(ht.y * 0.02) * 0.35;
        if (ht.y < -24) {
          ht.y = h + 24;
          ht.x = Math.random() * w;
        }
        drawMiniHeart(ctx, ht.x, ht.y, ht.s, ht.col, ht.alpha, ht.rot);
      }

      requestAnimationFrame(frame);
    }
    frame();
  }

  // Continuous dreamy ambient layer across ALL storybook pages (hearts, petals, sparkles, bokeh, butterflies)
  function initWorldAmbientCanvas(canvas) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let w = 0;
    let h = 0;
    let hearts = [];
    let petals = [];
    let sparkles = [];
    let butterflies = [];
    let tick = 0;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      hearts = Array.from({ length: 24 }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        s: 7 + Math.random() * 11,
        vy: 0.35 + Math.random() * 0.55,
        vx: (Math.random() - 0.5) * 0.3,
        alpha: 0.2 + Math.random() * 0.32,
        col: ['#ff88b8', '#ffb8d6', '#d8b4ff', '#ff9ec7'][Math.floor(Math.random() * 4)],
      }));

      petals = Array.from({ length: 26 }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vy: 0.5 + Math.random() * 0.75,
        vx: 0.25 + Math.random() * 0.4,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.04,
        s: 5 + Math.random() * 5,
        col: ['#ff9fc7', '#ffcbe1', '#e6ccff', '#ffe699'][Math.floor(Math.random() * 4)],
      }));

      sparkles = Array.from({ length: 28 }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        s: 4 + Math.random() * 6,
        phase: Math.random() * Math.PI * 2,
        speed: 0.03 + Math.random() * 0.04,
        col: Math.random() > 0.4 ? '#ffe885' : '#ffb8dc',
      }));

      butterflies = Array.from({ length: 4 }, (_, i) => ({
        x: Math.random() * w,
        y: 80 + Math.random() * (h - 160),
        vx: (0.45 + Math.random() * 0.45) * (i % 2 === 0 ? 1 : -1),
        phase: Math.random() * Math.PI * 2,
        col: ['#ffb3d9', '#d7b8ff', '#ffe28f', '#9fe5ff'][i],
      }));
    }

    resize();
    window.addEventListener('resize', resize);

    function frame() {
      tick++;
      ctx.clearRect(0, 0, w, h);

      for (const sp of sparkles) {
        sp.phase += sp.speed;
        const a = 0.15 + 0.6 * (0.5 + 0.5 * Math.sin(sp.phase));
        drawSparkle(ctx, sp.x, sp.y, sp.s, sp.col, a, sp.phase * 0.5);
      }

      for (const p of petals) {
        p.y += p.vy;
        p.x += p.vx + Math.sin(p.y * 0.02) * 0.45;
        p.rot += p.vr;
        if (p.y > h + 20) {
          p.y = -18;
          p.x = Math.random() * w;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = 0.45;
        ctx.fillStyle = p.col;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.s, p.s * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      for (const ht of hearts) {
        ht.y -= ht.vy;
        ht.x += ht.vx + Math.sin(ht.y * 0.018) * 0.35;
        if (ht.y < -22) {
          ht.y = h + 22;
          ht.x = Math.random() * w;
        }
        drawMiniHeart(ctx, ht.x, ht.y, ht.s, ht.col, ht.alpha);
      }

      for (const b of butterflies) {
        b.x += b.vx;
        b.y += Math.sin(tick * 0.03 + b.phase) * 0.55;
        if (b.x > w + 30) b.x = -30;
        if (b.x < -30) b.x = w + 30;
        const flap = 0.35 + 0.65 * Math.abs(Math.sin(tick * 0.14 + b.phase));
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.globalAlpha = 0.55;
        ctx.fillStyle = b.col;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(-5.5 * flap, -2, 6 * flap, 7, -0.35, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(5.5 * flap, -2, 6 * flap, 7, 0.35, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.restore();
      }

      requestAnimationFrame(frame);
    }
    frame();
  }

  function initSignaturePetals(canvas) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let w = 0;
    let h = 0;
    let items = [];

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width || window.innerWidth;
      h = rect.height || window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      items = Array.from({ length: 44 }, (_, i) => ({
        kind: i % 3 === 0 ? 'heart' : i % 3 === 1 ? 'rose' : 'sparkle',
        x: Math.random() * w,
        y: Math.random() * h,
        vy: 0.45 + Math.random() * 0.85,
        vx: (Math.random() - 0.5) * 0.45,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.03,
        size: 6 + Math.random() * 8,
        col: ['#ff80b0', '#ffb6d2', '#ffe28f', '#d9b8ff'][i % 4],
      }));
    }

    resize();
    window.addEventListener('resize', resize);

    function frame() {
      ctx.clearRect(0, 0, w, h);
      for (const p of items) {
        p.y += p.vy;
        p.x += p.vx + Math.sin(p.y * 0.015) * 0.35;
        p.rot += p.vr;
        if (p.y > h + 24) {
          p.y = -20;
          p.x = Math.random() * w;
        }
        if (p.kind === 'heart') {
          drawMiniHeart(ctx, p.x, p.y, p.size, p.col, 0.72, p.rot);
        } else if (p.kind === 'rose') {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = 0.78;
          ctx.fillStyle = p.col;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 0.9, p.size * 0.55, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = '#fff3b8';
          ctx.globalAlpha = 0.65;
          ctx.beginPath();
          ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      requestAnimationFrame(frame);
    }
    frame();
  }

  // Interactive Flower Garden
  function initFlowerGarden(canvas, onCountChange) {
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');
    let w = 0;
    let h = 0;
    const flowers = [];
    const petals = [];
    const fireflies = [];
    const butterflies = [];
    const types = ['rose', 'tulip', 'sunflower'];

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width || 800;
      h = rect.height || 430;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    // Seed initial flowers, fireflies, butterflies, petals
    for (let i = 0; i < 12; i++) {
      flowers.push({
        x: (0.06 + (i / 11) * 0.88) * (w || 800),
        y: (0.64 + Math.random() * 0.31) * (h || 430),
        type: types[i % types.length],
        scale: 0.8 + Math.random() * 0.35,
        growth: 1,
        swayPhase: Math.random() * Math.PI * 2,
      });
    }
    for (let i = 0; i < 18; i++) {
      fireflies.push({
        x: Math.random() * (w || 800),
        y: Math.random() * (h || 430),
        phase: Math.random() * Math.PI * 2,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.4,
      });
    }
    for (let i = 0; i < 5; i++) {
      butterflies.push({
        x: Math.random() * (w || 800),
        y: 60 + Math.random() * 190,
        vx: (0.6 + Math.random() * 0.6) * (i % 2 === 0 ? 1 : -1),
        phase: Math.random() * Math.PI * 2,
        col: ['#ffb3d9', '#d7b8ff', '#ffe28f', '#9fe5ff', '#ffc4d6'][i],
      });
    }
    for (let i = 0; i < 16; i++) {
      petals.push({
        x: Math.random() * (w || 800),
        y: Math.random() * (h || 430),
        vy: 0.5 + Math.random() * 0.6,
        vx: 0.3 + Math.random() * 0.4,
        rot: Math.random() * Math.PI * 2,
        col: ['#ff9bc2', '#ffc7de', '#ffd9ec'][i % 3],
      });
    }

    if (onCountChange) onCountChange(flowers.length);

    function addFlower(x, y, type) {
      const fx = x ?? (0.06 + Math.random() * 0.88) * w;
      const fy = y ?? (0.61 + Math.random() * 0.33) * h;
      flowers.push({
        x: fx,
        y: Math.max(h * 0.59, Math.min(h * 0.96, fy)),
        type: type || types[Math.floor(Math.random() * types.length)],
        scale: 0.85 + Math.random() * 0.4,
        growth: 0.05,
        swayPhase: Math.random() * Math.PI * 2,
      });
      if (flowers.length > 160) flowers.shift();
      if (onCountChange) onCountChange(flowers.length);
    }

    function sendHundredFlowers() {
      const countToPlant = 28;
      for (let i = 0; i < countToPlant; i++) {
        setTimeout(() => {
          addFlower();
        }, i * 35);
      }
      for (let i = 0; i < 65; i++) {
        petals.push({
          x: Math.random() * w,
          y: -Math.random() * 140,
          vy: 1.5 + Math.random() * 1.8,
          vx: (Math.random() - 0.3) * 1.4,
          rot: Math.random() * Math.PI * 2,
          col: ['#ff6fa6', '#ffb4d2', '#ffe07a', '#d4b4ff'][i % 4],
          temp: true,
        });
      }
    }

    function drawGardenFlower(fl, time) {
      if (fl.growth < 1) fl.growth = Math.min(1, fl.growth + 0.07);
      const ease = 1 - Math.pow(1 - fl.growth, 3);
      const sway = Math.sin(time * 0.002 + fl.swayPhase) * 0.08;

      ctx.save();
      ctx.translate(fl.x, fl.y);
      ctx.scale(fl.scale * ease, fl.scale * ease);
      ctx.rotate(sway);

      // Stem
      ctx.strokeStyle = '#569c65';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(3, -18, 0, -34);
      ctx.stroke();

      // Leaf
      ctx.fillStyle = '#7bd08b';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(8, -14, 8, 4, -0.45, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      ctx.translate(0, -36);

      if (fl.type === 'rose') {
        ctx.fillStyle = '#ff6b9e';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.beginPath();
        ctx.arc(-2, -1, 7, 0.2, Math.PI * 1.7);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(1, 1, 3, 0, Math.PI * 1.4);
        ctx.stroke();
      } else if (fl.type === 'tulip') {
        ctx.fillStyle = '#ff96c0';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-11, -4);
        ctx.quadraticCurveTo(-12, 12, 0, 12);
        ctx.quadraticCurveTo(12, 12, 11, -4);
        ctx.lineTo(5, -12);
        ctx.lineTo(0, -5);
        ctx.lineTo(-5, -12);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
      } else {
        // Sunflower
        for (let p = 0; p < 10; p++) {
          ctx.save();
          ctx.rotate((p * Math.PI * 2) / 10);
          ctx.fillStyle = '#ffd54f';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.ellipse(0, -10, 4.2, 7.5, 0, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
          ctx.restore();
        }
        ctx.fillStyle = '#7d4d32';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    }

    function frame(time) {
      ctx.clearRect(0, 0, w, h);

      // Sort by y for natural depth
      const sorted = flowers.slice().sort((a, b) => a.y - b.y);
      for (const fl of sorted) drawGardenFlower(fl, time);

      // Butterflies
      for (const b of butterflies) {
        b.x += b.vx;
        b.y += Math.sin(time * 0.004 + b.phase) * 0.6;
        if (b.x > w + 30) b.x = -30;
        if (b.x < -30) b.x = w + 30;
        const flap = 0.35 + 0.65 * Math.abs(Math.sin(time * 0.015 + b.phase));
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.fillStyle = b.col;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(-6 * flap, -2, 7 * flap, 8, -0.35, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(6 * flap, -2, 7 * flap, 8, 0.35, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.restore();
      }

      // Fireflies
      for (const f of fireflies) {
        f.x += f.vx;
        f.y += f.vy;
        f.phase += 0.05;
        if (f.x < 0) f.x = w;
        if (f.x > w) f.x = 0;
        if (f.y < 0) f.y = h;
        if (f.y > h) f.y = 0;
        const a = 0.3 + 0.7 * Math.abs(Math.sin(f.phase));
        ctx.fillStyle = `rgba(255, 240, 140, ${a})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, 3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Floating petals
      for (let i = petals.length - 1; i >= 0; i--) {
        const p = petals[i];
        p.y += p.vy;
        p.x += p.vx + Math.sin(p.y * 0.03) * 0.5;
        p.rot += 0.03;
        if (p.y > h + 20) {
          if (p.temp) {
            petals.splice(i, 1);
            continue;
          }
          p.y = -15;
          p.x = Math.random() * w;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.col;
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.ellipse(0, 0, 6.5, 3.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);

    return { addFlower, sendHundredFlowers };
  }

  // Celebration Burst Canvas (for unlock, 100 flowers, gift open, hug clicks)
  function createCelebrationBurst(canvas) {
    if (!canvas) return () => {};
    const ctx = canvas.getContext('2d');
    const particles = [];

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    function loop() {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.rot += p.vr;
        p.life -= 0.014;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        if (p.kind === 'heart') {
          drawMiniHeart(ctx, p.x, p.y, p.size, p.col, p.life, p.rot);
        } else {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = p.life;
          ctx.fillStyle = p.col;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 0.85, p.size * 0.48, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      requestAnimationFrame(loop);
    }
    loop();

    return function burst(opts = {}) {
      const cx = opts.x ?? window.innerWidth / 2;
      const cy = opts.y ?? window.innerHeight / 2;
      const count = opts.count ?? 45;
      const cols = ['#ff6ca6', '#ffb3d1', '#ffe17a', '#c9a6ff', '#9ee6ff'];
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const speed = 2.5 + Math.random() * 6.5;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(a) * speed,
          vy: Math.sin(a) * speed - 2.5,
          gravity: opts.petalRain ? 0.08 : 0.14,
          rot: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.14,
          size: 7 + Math.random() * 8,
          col: cols[i % cols.length],
          kind: i % 2 === 0 ? 'heart' : 'petal',
          life: 1,
        });
      }
    };
  }

  // Desktop Cursor Sparkle / Heart Trail
  function initCursorTrail(canvas) {
    if (!canvas || !window.matchMedia('(pointer: fine)').matches) return;
    const ctx = canvas.getContext('2d');
    const trails = [];

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    let lastAdd = 0;
    window.addEventListener('mousemove', (e) => {
      const now = performance.now();
      if (now - lastAdd < 32) return;
      lastAdd = now;
      trails.push({
        x: e.clientX,
        y: e.clientY,
        vy: -0.6 - Math.random() * 0.7,
        vx: (Math.random() - 0.5) * 0.6,
        size: 5 + Math.random() * 4,
        life: 1,
        col: Math.random() > 0.4 ? '#ff84b5' : '#ffe082',
      });
    });

    function frame() {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (let i = trails.length - 1; i >= 0; i--) {
        const t = trails[i];
        t.x += t.vx;
        t.y += t.vy;
        t.life -= 0.032;
        if (t.life <= 0) {
          trails.splice(i, 1);
          continue;
        }
        drawMiniHeart(ctx, t.x, t.y, t.size, t.col, t.life * 0.8);
      }
      requestAnimationFrame(frame);
    }
    frame();
  }

  return {
    initStarfieldCanvas,
    initWorldAmbientCanvas,
    initSignaturePetals,
    initFlowerGarden,
    createCelebrationBurst,
    initCursorTrail,
  };
})();
