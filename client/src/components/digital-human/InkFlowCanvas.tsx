/**
 * InkFlowCanvas — Cinematic vertical poetry canvas
 *
 * Renders Chinese classical poetry in vertical columns (竖排) across the full
 * viewport with layered depth. Ink orbs act as ambient light sources that
 * illuminate nearby text. Mouse interaction creates golden glow trails and
 * ink ripples on click.
 *
 * Architecture:
 * - Vertical columns of calligraphy text at multiple depth layers
 * - Ink orbs bounce and glow, brightening nearby characters
 * - Pointer trail and click ripple effects
 * - Gentle upward drift for atmospheric motion
 */
import { useRef, useEffect, useCallback } from 'react';

// ═══════════════════════════════════════════════════
// Types
// ═══════════════════════════════════════════════════

interface InkOrb {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  color: [number, number, number];
  opacity: number;
  phase: number;
}

interface GlowTrailPoint {
  x: number;
  y: number;
  age: number;
  alpha: number;
}

interface InkRipple {
  x: number;
  y: number;
  age: number;
  maxAge: number;
  maxR: number;
  color: [number, number, number];
}

interface TextColumn {
  chars: string[];
  x: number;
  startY: number;
  drift: number; // upward drift speed (px/s)
  fontSize: number;
  baseAlpha: number;
  layer: number; // 0 = far background, 1 = mid, 2 = foreground
  font: string;
  charSpacing: number;
}

// ═══════════════════════════════════════════════════
// Poetry Data — expanded for full coverage
// ═══════════════════════════════════════════════════

const POEM_LINES = [
  '举杯邀明月对影成三人',
  '大江东去浪淘尽千古风流人物',
  '行到水穷处坐看云起时',
  '寻寻觅觅冷冷清清凄凄惨惨戚戚',
  '醉里挑灯看剑梦回吹角连营',
  '怒发冲冠凭栏处潇潇雨歇',
  '国破山河在城春草木深',
  '空山新雨后天气晚来秋',
  '明月松间照清泉石上流',
  '但愿人长久千里共婵娟',
  '万里赴戎机关山度若飞',
  '飞流直下三千尺疑是银河落九天',
  '人生得意须尽欢莫使金樽空对月',
  '床前明月光疑是地上霜',
  '无边落木萧萧下不尽长江滚滚来',
  '蓦然回首那人却在灯火阑珊处',
  '三十功名尘与土八千里路云和月',
  '匈奴未灭何以家为',
  '唧唧复唧唧木兰当户织',
  '朝如青丝暮成雪人生几何',
  '千古兴亡多少事悠悠不尽长江滚滚流',
  '风急天高猿啸哀渚清沙白鸟飞回',
  '八百里分麾下炙五十弦翻塞外声',
  '白日依山尽黄河入海流',
  '海内存知己天涯若比邻',
  '春江潮水连海平海上明月共潮生',
  '落霞与孤鹜齐飞秋水共长天一色',
  '天生我材必有用千金散尽还复来',
  '会当凌绝顶一览众山小',
  '欲穷千里目更上一层楼',
  '长风破浪会有时直挂云帆济沧海',
  '黄沙百战穿金甲不破楼兰终不还',
  '独在异乡为异客每逢佳节倍思亲',
  '两个黄鹂鸣翠柳一行白鹭上青天',
  '春风得意马蹄疾一日看尽长安花',
  '山重水复疑无路柳暗花明又一村',
  '莫愁前路无知己天下谁人不识君',
  '洛阳亲友如相问一片冰心在玉壶',
  '仰天大笑出门去我辈岂是蓬蒿人',
  '古来圣贤皆寂寞惟有饮者留其名',
];

const ORB_DEFS: { fx: number; fy: number; r: number; vx: number; vy: number; color: [number, number, number] }[] = [
  { fx: 0.20, fy: 0.35, r: 90, vx: 12, vy: 8, color: [212, 167, 106] },
  { fx: 0.65, fy: 0.25, r: 75, vx: -10, vy: 14, color: [200, 88, 64] },
  { fx: 0.45, fy: 0.70, r: 80, vx: 14, vy: -12, color: [139, 170, 187] },
  { fx: 0.80, fy: 0.55, r: 60, vx: -16, vy: -8, color: [127, 50, 34] },
  { fx: 0.10, fy: 0.65, r: 55, vx: 8, vy: 12, color: [155, 122, 204] },
];

// ═══════════════════════════════════════════════════
// Generate vertical text columns across the canvas
// ═══════════════════════════════════════════════════

function generateColumns(width: number, height: number): TextColumn[] {
  const columns: TextColumn[] = [];
  const isMobile = width < 640;
  const isTablet = width < 1024;

  // Layer definitions: [fontSize, alpha, driftSpeed, count]
  const layers: { fontSize: number; alpha: number; drift: number; count: number; font: string }[] = isMobile
    ? [
        { fontSize: 14, alpha: 0.06, drift: 3, count: 8, font: "'Noto Serif SC', serif" },
        { fontSize: 20, alpha: 0.12, drift: 5, count: 6, font: "'Ma Shan Zheng', cursive" },
        { fontSize: 30, alpha: 0.20, drift: 8, count: 4, font: "'Ma Shan Zheng', cursive" },
      ]
    : isTablet
      ? [
          { fontSize: 16, alpha: 0.05, drift: 2, count: 12, font: "'Noto Serif SC', serif" },
          { fontSize: 24, alpha: 0.10, drift: 4, count: 8, font: "'Ma Shan Zheng', cursive" },
          { fontSize: 36, alpha: 0.18, drift: 7, count: 5, font: "'Ma Shan Zheng', cursive" },
        ]
      : [
          { fontSize: 18, alpha: 0.04, drift: 1.5, count: 16, font: "'Noto Serif SC', serif" },
          { fontSize: 28, alpha: 0.08, drift: 3, count: 12, font: "'Ma Shan Zheng', cursive" },
          { fontSize: 44, alpha: 0.16, drift: 6, count: 7, font: "'Ma Shan Zheng', cursive" },
        ];

  let poemIdx = 0;

  for (let layerIdx = 0; layerIdx < layers.length; layerIdx++) {
    const layer = layers[layerIdx];
    const colSpacing = width / (layer.count + 1);

    for (let ci = 0; ci < layer.count; ci++) {
      const poem = POEM_LINES[poemIdx % POEM_LINES.length];
      poemIdx++;

      const chars = poem.split('');
      const charSpacing = layer.fontSize * 1.6;
      const totalHeight = chars.length * charSpacing;

      // Stagger start positions so columns don't all begin at the same Y
      const startY = -totalHeight * (Math.random() * 0.5) + height * 0.05;

      // Slight horizontal jitter
      const jitter = (Math.random() - 0.5) * colSpacing * 0.3;

      columns.push({
        chars,
        x: colSpacing * (ci + 1) + jitter,
        startY,
        drift: layer.drift + Math.random() * 2,
        fontSize: layer.fontSize,
        baseAlpha: layer.alpha + Math.random() * layer.alpha * 0.3,
        layer: layerIdx,
        font: `${layer.fontSize}px ${layer.font}`,
        charSpacing,
      });
    }
  }

  return columns;
}

// ═══════════════════════════════════════════════════
// React Component
// ═══════════════════════════════════════════════════

export default function InkFlowCanvas({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<{
    orbs: InkOrb[];
    pointer: { x: number; y: number };
    drag: { orbIndex: number; startPx: number; startPy: number; startOx: number; startOy: number } | null;
    lastTime: number | null;
    animId: number | null;
    width: number;
    height: number;
    dpr: number;
    glowTrail: GlowTrailPoint[];
    lastTrailTime: number;
    ripples: InkRipple[];
    columns: TextColumn[];
    time: number;
  }>({
    orbs: [],
    pointer: { x: -9999, y: -9999 },
    drag: null,
    lastTime: null,
    animId: null,
    width: 0,
    height: 0,
    dpr: 1,
    glowTrail: [],
    lastTrailTime: 0,
    ripples: [],
    columns: [],
    time: 0,
  });

  const render = useCallback((now: number) => {
    const st = stateRef.current;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height, dpr, orbs } = st;
    const dt = st.lastTime ? Math.min((now - st.lastTime) / 1000, 0.05) : 0;
    st.lastTime = now;
    st.time += dt;

    const gutter = 20;

    // ── Update orb physics ──
    for (let i = 0; i < orbs.length; i++) {
      const orb = orbs[i];
      if (st.drag && st.drag.orbIndex === i) continue;

      orb.phase += dt * 0.8;
      const pulse = 1 + Math.sin(orb.phase) * 0.05;
      orb.opacity = 0.2 + Math.sin(orb.phase * 0.7) * 0.08;

      orb.x += orb.vx * dt;
      orb.y += orb.vy * dt;

      const effectiveR = orb.r * pulse;
      if (orb.x - effectiveR < gutter) { orb.x = gutter + effectiveR; orb.vx = Math.abs(orb.vx); }
      if (orb.x + effectiveR > width - gutter) { orb.x = width - gutter - effectiveR; orb.vx = -Math.abs(orb.vx); }
      if (orb.y - effectiveR < gutter) { orb.y = gutter + effectiveR; orb.vy = Math.abs(orb.vy); }
      if (orb.y + effectiveR > height - gutter) { orb.y = height - gutter - effectiveR; orb.vy = -Math.abs(orb.vy); }
    }

    // Orb-orb repulsion
    for (let i = 0; i < orbs.length; i++) {
      for (let j = i + 1; j < orbs.length; j++) {
        const a = orbs[i], b = orbs[j];
        const dx = b.x - a.x, dy = b.y - a.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const minDist = a.r + b.r + 20;
        if (dist >= minDist || dist <= 0.1) continue;
        const force = (minDist - dist) * 0.6;
        const nx = dx / dist, ny = dy / dist;
        if (!(st.drag && st.drag.orbIndex === i)) { a.vx -= nx * force * dt; a.vy -= ny * force * dt; }
        if (!(st.drag && st.drag.orbIndex === j)) { b.vx += nx * force * dt; b.vy += ny * force * dt; }
      }
    }

    // ── Render ──
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    // Background — deep ink wash
    const bgGrad = ctx.createRadialGradient(width * 0.5, height * 0.3, 0, width * 0.5, height * 0.5, width * 0.8);
    bgGrad.addColorStop(0, '#1a0e00');
    bgGrad.addColorStop(0.5, '#0d0805');
    bgGrad.addColorStop(1, '#050301');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Subtle vertical guide lines (rice paper feel)
    ctx.strokeStyle = 'rgba(212,167,106,0.015)';
    ctx.lineWidth = 0.5;
    const guideSpacing = width < 640 ? 50 : 80;
    for (let x = gutter; x <= width - gutter; x += guideSpacing) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
    }

    // Draw orbs — ink wash glow effect
    for (const orb of orbs) {
      const pulse = 1 + Math.sin(orb.phase) * 0.05;
      const effectiveR = orb.r * pulse;
      const [r, g, b] = orb.color;

      // Outer glow
      const outerGrad = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, effectiveR * 2);
      outerGrad.addColorStop(0, `rgba(${r},${g},${b},${orb.opacity * 0.35})`);
      outerGrad.addColorStop(0.3, `rgba(${r},${g},${b},${orb.opacity * 0.15})`);
      outerGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = outerGrad;
      ctx.beginPath(); ctx.arc(orb.x, orb.y, effectiveR * 2, 0, Math.PI * 2); ctx.fill();

      // Inner core
      const innerGrad = ctx.createRadialGradient(
        orb.x - effectiveR * 0.2, orb.y - effectiveR * 0.2, 0,
        orb.x, orb.y, effectiveR,
      );
      innerGrad.addColorStop(0, `rgba(${r},${g},${b},${orb.opacity * 0.5})`);
      innerGrad.addColorStop(0.5, `rgba(${r},${g},${b},${orb.opacity * 0.2})`);
      innerGrad.addColorStop(1, `rgba(${r},${g},${b},0.02)`);
      ctx.fillStyle = innerGrad;
      ctx.beginPath(); ctx.arc(orb.x, orb.y, effectiveR, 0, Math.PI * 2); ctx.fill();

      // Ring
      ctx.strokeStyle = `rgba(${r},${g},${b},${orb.opacity * 0.4})`;
      ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.arc(orb.x, orb.y, effectiveR * 0.6, 0, Math.PI * 2); ctx.stroke();
    }

    // ── Draw vertical text columns ──
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';

    for (const col of st.columns) {
      ctx.font = col.font;

      // Drift upward over time, wrap around
      const totalHeight = col.chars.length * col.charSpacing + height;
      const yOffset = (col.startY - st.time * col.drift) % totalHeight;

      for (let ci = 0; ci < col.chars.length; ci++) {
        const charY = yOffset + ci * col.charSpacing;

        // Wrap: if character drifted above viewport, wrap to bottom
        let drawY = charY;
        if (drawY < -col.charSpacing) {
          drawY += totalHeight;
        }
        if (drawY > height + col.charSpacing) continue;

        // Compute proximity to orbs for illumination
        let illumination = 0;
        let closestOrbColor: [number, number, number] = [232, 227, 209];
        let closestDist = Infinity;

        for (const orb of orbs) {
          const dx = col.x - orb.x;
          const dy = drawY - orb.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const influence = Math.max(0, 1 - dist / (orb.r * 3));
          if (influence > illumination) {
            illumination = influence;
            closestOrbColor = orb.color;
          }
          if (dist < closestDist) closestDist = dist;
        }

        // Pointer proximity glow
        const pdx = col.x - st.pointer.x;
        const pdy = drawY - st.pointer.y;
        const pDist = Math.sqrt(pdx * pdx + pdy * pdy);
        const pointerGlow = Math.max(0, 1 - pDist / 150);

        // Final alpha = base + orb illumination + pointer glow
        const alpha = Math.min(1, col.baseAlpha + illumination * 0.5 + pointerGlow * 0.3);

        // Edge fade: characters near top/bottom edges fade out
        const edgeFade = Math.min(
          drawY < 60 ? drawY / 60 : 1,
          drawY > height - 60 ? (height - drawY) / 60 : 1,
        );
        const finalAlpha = alpha * Math.max(0, edgeFade);

        if (finalAlpha < 0.01) continue;

        // Color: blend between parchment and orb color based on illumination
        if (illumination > 0.1) {
          const [cr, cg, cb] = closestOrbColor;
          const blend = illumination * 0.6;
          const fr = Math.round(232 * (1 - blend) + cr * blend);
          const fg = Math.round(227 * (1 - blend) + cg * blend);
          const fb = Math.round(209 * (1 - blend) + cb * blend);
          ctx.fillStyle = `rgba(${fr},${fg},${fb},${finalAlpha})`;
        } else if (pointerGlow > 0.05) {
          ctx.fillStyle = `rgba(212,167,106,${finalAlpha})`;
        } else {
          ctx.fillStyle = `rgba(232,227,209,${finalAlpha})`;
        }

        // Shadow glow for foreground layer characters near orbs
        if (col.layer === 2 && illumination > 0.2) {
          const [cr, cg, cb] = closestOrbColor;
          ctx.shadowColor = `rgba(${cr},${cg},${cb},${illumination * 0.4})`;
          ctx.shadowBlur = 16 * illumination;
        } else {
          ctx.shadowColor = 'transparent';
          ctx.shadowBlur = 0;
        }

        ctx.fillText(col.chars[ci], col.x, drawY);
      }
    }

    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;

    // ── Pointer glow trail ──
    const trail = st.glowTrail;
    if (st.pointer.x > 0 && st.pointer.y > 0 && now - st.lastTrailTime > 40) {
      trail.push({ x: st.pointer.x, y: st.pointer.y, age: 0, alpha: 0.5 });
      st.lastTrailTime = now;
      if (trail.length > 30) trail.shift();
    }
    for (let i = trail.length - 1; i >= 0; i--) {
      trail[i].age += dt;
      trail[i].alpha = Math.max(0, 0.5 - trail[i].age * 0.8);
      if (trail[i].alpha <= 0) { trail.splice(i, 1); continue; }
      const tp = trail[i];
      const trailGrad = ctx.createRadialGradient(tp.x, tp.y, 0, tp.x, tp.y, 18 + tp.age * 10);
      trailGrad.addColorStop(0, `rgba(212,167,106,${tp.alpha * 0.4})`);
      trailGrad.addColorStop(0.5, `rgba(212,167,106,${tp.alpha * 0.15})`);
      trailGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = trailGrad;
      ctx.beginPath(); ctx.arc(tp.x, tp.y, 18 + tp.age * 10, 0, Math.PI * 2); ctx.fill();
    }

    // ── Draw & age ripples ──
    for (let i = st.ripples.length - 1; i >= 0; i--) {
      const rp = st.ripples[i];
      rp.age += dt;
      if (rp.age >= rp.maxAge) { st.ripples.splice(i, 1); continue; }
      const progress = rp.age / rp.maxAge;
      const r = rp.maxR * progress;
      const alpha = 0.3 * (1 - progress);
      const [cr, cg, cb] = rp.color;
      ctx.strokeStyle = `rgba(${cr},${cg},${cb},${alpha})`;
      ctx.lineWidth = 1.5 * (1 - progress * 0.5);
      ctx.beginPath(); ctx.arc(rp.x, rp.y, r, 0, Math.PI * 2); ctx.stroke();
      if (r > 20) {
        ctx.strokeStyle = `rgba(${cr},${cg},${cb},${alpha * 0.5})`;
        ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.arc(rp.x, rp.y, r * 0.5, 0, Math.PI * 2); ctx.stroke();
      }
    }

    // Decorative corner seals
    ctx.strokeStyle = 'rgba(212,167,106,0.12)';
    ctx.lineWidth = 1;
    const cs = 24;
    const g = 16;
    ctx.beginPath(); ctx.moveTo(g, g + cs); ctx.lineTo(g, g); ctx.lineTo(g + cs, g); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(width - g - cs, g); ctx.lineTo(width - g, g); ctx.lineTo(width - g, g + cs); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(g, height - g - cs); ctx.lineTo(g, height - g); ctx.lineTo(g + cs, height - g); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(width - g - cs, height - g); ctx.lineTo(width - g, height - g); ctx.lineTo(width - g, height - g - cs); ctx.stroke();

    ctx.restore();

    st.animId = requestAnimationFrame(render);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const st = stateRef.current;
    const dpr = window.devicePixelRatio || 1;
    st.dpr = dpr;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      st.width = rect.width;
      st.height = rect.height;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;

      // Regenerate text columns for new dimensions
      st.columns = generateColumns(rect.width, rect.height);

      // Re-initialize orbs
      const orbScale = rect.width < 640 ? 0.5 : rect.width < 1024 ? 0.7 : 1;
      st.orbs = ORB_DEFS.map(d => ({
        x: d.fx * rect.width,
        y: d.fy * rect.height,
        r: d.r * orbScale * Math.min(1, rect.width / 800),
        vx: d.vx * orbScale,
        vy: d.vy * orbScale,
        color: d.color,
        opacity: 0.25,
        phase: Math.random() * Math.PI * 2,
      }));
    };
    resize();

    // Start animation
    st.animId = requestAnimationFrame(render);

    // Pointer events
    const handlePointerDown = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      st.pointer = { x: px, y: py };

      // Check orb drag
      for (let i = st.orbs.length - 1; i >= 0; i--) {
        const orb = st.orbs[i];
        const dx = px - orb.x, dy = py - orb.y;
        if (dx * dx + dy * dy <= orb.r * orb.r) {
          st.drag = { orbIndex: i, startPx: px, startPy: py, startOx: orb.x, startOy: orb.y };
          canvas.style.cursor = 'grabbing';
          e.preventDefault();
          return;
        }
      }

      // Spawn ink ripple
      const colors: [number, number, number][] = [[212, 167, 106], [200, 88, 64], [139, 170, 187]];
      st.ripples.push({
        x: px, y: py, age: 0, maxAge: 1.2,
        maxR: 60 + Math.random() * 40,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      st.pointer = { x: px, y: py };

      if (st.drag) {
        const orb = st.orbs[st.drag.orbIndex];
        orb.x = st.drag.startOx + (px - st.drag.startPx);
        orb.y = st.drag.startOy + (py - st.drag.startPy);
      } else {
        let hovering = false;
        for (const orb of st.orbs) {
          const dx = px - orb.x, dy = py - orb.y;
          if (dx * dx + dy * dy <= orb.r * orb.r) { hovering = true; break; }
        }
        canvas.style.cursor = hovering ? 'grab' : 'default';
      }
    };

    const handlePointerUp = () => {
      if (st.drag) {
        st.drag = null;
        canvas.style.cursor = 'default';
      }
    };

    canvas.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('resize', resize);

    return () => {
      if (st.animId) cancelAnimationFrame(st.animId);
      canvas.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('resize', resize);
    };
  }, [render]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{ width: '100%', height: '100%', display: 'block', touchAction: 'none', willChange: 'contents' }}
    />
  );
}
