import React, { useEffect, useRef } from 'react';

interface ArrowPalette {
  lit: string;
  shade: string;
  edge: string;
  glow: string;
}

const IDS_PALETTES: ArrowPalette[] = [
  // Gold (IDS Primary Arrow)
  {
    lit: '#FDE68A',
    shade: '#D97706',
    edge: '#FEF3C7',
    glow: 'rgba(251, 191, 36, 0.72)',
  },
  // Crimson Red
  {
    lit: '#FCA5A5',
    shade: '#B91C1C',
    edge: '#FEE2E2',
    glow: 'rgba(239, 68, 68, 0.65)',
  },
  // Electric Sky Blue
  {
    lit: '#7DD3FC',
    shade: '#0369A1',
    edge: '#E0F2FE',
    glow: 'rgba(56, 189, 248, 0.68)',
  },
  // Obsidian Metallic Chrome
  {
    lit: '#E2E8F0',
    shade: '#1E293B',
    edge: '#F8FAFC',
    glow: 'rgba(148, 163, 184, 0.55)',
  },
];

interface OrbitArrowSpec {
  palette: ArrowPalette;
  phase: number;
  speed: number;
  rx: number;
  ry: number;
  rz: number;
  tiltX: number;
  tiltZ: number;
  offsetX: number;
  offsetY: number;
  size: number;
  trailSpan: number;
}

interface SparkSpec {
  phase: number;
  speed: number;
  rx: number;
  ry: number;
  rz: number;
  tiltX: number;
  tiltZ: number;
  color: string;
  size: number;
}

interface Point3D {
  x: number;
  y: number;
  z: number;
}

function rotatePoint3D(p: Point3D, tiltX: number, tiltZ: number): Point3D {
  // Rotate around X axis
  const cosX = Math.cos(tiltX);
  const sinX = Math.sin(tiltX);
  const y1 = p.y * cosX - p.z * sinX;
  const z1 = p.y * sinX + p.z * cosX;

  // Rotate around Z axis
  const cosZ = Math.cos(tiltZ);
  const sinZ = Math.sin(tiltZ);
  const x2 = p.x * cosZ - y1 * sinZ;
  const y2 = p.x * sinZ + y1 * cosZ;

  return { x: x2, y: y2, z: z1 };
}

function projectPoint(
  p: Point3D,
  originX: number,
  originY: number,
  fov: number
): { sx: number; sy: number; scale: number; z: number } {
  const safeZ = Math.max(-fov * 0.65, p.z);
  const scale = fov / (fov + safeZ);
  return {
    sx: originX + p.x * scale,
    sy: originY + p.y * scale,
    scale,
    z: safeZ,
  };
}

export const HeroArrowOrbit3D: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const arrows: OrbitArrowSpec[] = [
      // Inner tight 3D orbit spinning directly around the 4-color IDS arrow emblem
      {
        palette: IDS_PALETTES[0],
        phase: 0.2,
        speed: 0.72,
        rx: 118,
        ry: 56,
        rz: 120,
        tiltX: 0.45,
        tiltZ: -0.32,
        offsetX: -0.04,
        offsetY: 0.01,
        size: 18,
        trailSpan: 0.9,
      },
      {
        palette: IDS_PALETTES[1],
        phase: 2.3,
        speed: 0.72,
        rx: 118,
        ry: 56,
        rz: 120,
        tiltX: 0.45,
        tiltZ: -0.32,
        offsetX: -0.04,
        offsetY: 0.01,
        size: 16,
        trailSpan: 0.85,
      },
      {
        palette: IDS_PALETTES[2],
        phase: 4.4,
        speed: 0.72,
        rx: 118,
        ry: 56,
        rz: 120,
        tiltX: 0.45,
        tiltZ: -0.32,
        offsetX: -0.04,
        offsetY: 0.01,
        size: 16,
        trailSpan: 0.85,
      },
      // Counter-tilted 3D halo orbiting across the full IDS Logo + Brand Text block
      {
        palette: IDS_PALETTES[0],
        phase: 0.9,
        speed: -0.52,
        rx: 175,
        ry: 62,
        rz: 145,
        tiltX: -0.36,
        tiltZ: 0.16,
        offsetX: 0.03,
        offsetY: 0.02,
        size: 19,
        trailSpan: 0.84,
      },
      {
        palette: IDS_PALETTES[2],
        phase: 2.95,
        speed: -0.52,
        rx: 175,
        ry: 62,
        rz: 145,
        tiltX: -0.36,
        tiltZ: 0.16,
        offsetX: 0.03,
        offsetY: 0.02,
        size: 17,
        trailSpan: 0.82,
      },
      {
        palette: IDS_PALETTES[3],
        phase: 5.05,
        speed: -0.52,
        rx: 175,
        ry: 62,
        rz: 145,
        tiltX: -0.36,
        tiltZ: 0.16,
        offsetX: 0.03,
        offsetY: 0.02,
        size: 15,
        trailSpan: 0.78,
      },
    ];

    const sparks: SparkSpec[] = Array.from({ length: 18 }, (_, idx) => ({
      phase: (idx / 18) * Math.PI * 2,
      speed: (idx % 2 === 0 ? 1 : -1) * (0.35 + (idx % 4) * 0.1),
      rx: 88 + (idx % 4) * 26,
      ry: 38 + (idx % 3) * 14,
      rz: 96 + (idx % 4) * 20,
      tiltX: idx % 2 === 0 ? 0.42 : -0.34,
      tiltZ: idx % 2 === 0 ? -0.28 : 0.2,
      color:
        idx % 3 === 0
          ? 'rgba(253, 230, 138, 0.92)'
          : idx % 3 === 1
            ? 'rgba(125, 211, 252, 0.88)'
            : 'rgba(252, 165, 165, 0.85)',
      size: 1.6 + (idx % 3) * 0.8,
    }));

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    const startTime = performance.now();

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const drawFrame = (now: number) => {
      const elapsed = prefersReducedMotion ? 1.25 : (now - startTime) / 1000;
      ctx.clearRect(0, 0, width, height);

      const fov = Math.max(580, width * 0.72);
      const scaleFactor = Math.max(0.62, Math.min(1.18, width / 1280));

      // Anchor strictly around IDS Logo (bottom-left quadrant, never crossing into Kenshin)
      const logoAnchorX = width * 0.165;
      const logoAnchorY = height * 0.795;

      type Renderable =
        | {
            kind: 'spark';
            z: number;
            sx: number;
            sy: number;
            radius: number;
            alpha: number;
            color: string;
          }
        | {
            kind: 'arrow';
            z: number;
            palette: ArrowPalette;
            headX: number;
            headY: number;
            angle: number;
            scale: number;
            arrowSize: number;
            alpha: number;
            bankTilt: number;
            trail: Array<{ sx: number; sy: number; scale: number }>;
          };

      const renderables: Renderable[] = [];

      // Compute orbital sparks tightly around the IDS Logo
      for (const sp of sparks) {
        const theta = sp.phase + elapsed * sp.speed;
        const raw: Point3D = {
          x: Math.cos(theta) * sp.rx * scaleFactor,
          y: Math.sin(theta * 2) * sp.ry * 0.55 * scaleFactor,
          z: Math.sin(theta) * sp.rz * scaleFactor,
        };
        const rot = rotatePoint3D(raw, sp.tiltX, sp.tiltZ);
        const proj = projectPoint(rot, logoAnchorX, logoAnchorY, fov);
        const depthAlpha = Math.max(0.22, Math.min(0.95, (proj.scale - 0.52) * 1.45));
        renderables.push({
          kind: 'spark',
          z: proj.z,
          sx: proj.sx,
          sy: proj.sy,
          radius: sp.size * proj.scale,
          alpha: depthAlpha,
          color: sp.color,
        });
      }

      // Compute 3D arrows + swept trails tightly around IDS Logo
      const trailSteps = 16;
      for (const arrow of arrows) {
        const ax = logoAnchorX + width * arrow.offsetX;
        const ay = logoAnchorY + height * arrow.offsetY;

        const thetaHead = arrow.phase + elapsed * arrow.speed;
        const trail: Array<{ sx: number; sy: number; scale: number; z: number }> =
          [];

        const dir = arrow.speed >= 0 ? 1 : -1;
        for (let i = trailSteps; i >= 0; i--) {
          const frac = i / trailSteps;
          const t = thetaHead - dir * frac * arrow.trailSpan;
          const raw: Point3D = {
            x: Math.cos(t) * arrow.rx * scaleFactor,
            y:
              Math.sin(t) * arrow.ry * scaleFactor +
              Math.sin(t * 2) * 18 * scaleFactor,
            z: Math.sin(t) * arrow.rz * scaleFactor,
          };
          const rot = rotatePoint3D(raw, arrow.tiltX, arrow.tiltZ);
          const proj = projectPoint(rot, ax, ay, fov);
          trail.push(proj);
        }

        const head = trail[trail.length - 1];
        const prev = trail[trail.length - 2] ?? head;
        const angle = Math.atan2(head.sy - prev.sy, head.sx - prev.sx);

        // Soft atmosphere fade when z is behind Kenshin (> 0) vs vibrant sharp in front (< 0)
        const depthAlpha = Math.max(
          0.26,
          Math.min(1, 0.72 - (head.z / (arrow.rz * scaleFactor + 1)) * 0.42)
        );
        const bankTilt = Math.sin(thetaHead) * 0.42;

        renderables.push({
          kind: 'arrow',
          z: head.z,
          palette: arrow.palette,
          headX: head.sx,
          headY: head.sy,
          angle,
          scale: head.scale,
          arrowSize: arrow.size * head.scale * scaleFactor,
          alpha: depthAlpha,
          bankTilt,
          trail,
        });
      }

      // Painter's algorithm sort: furthest (largest z) drawn first, closest (smallest z) drawn last
      renderables.sort((a, b) => b.z - a.z);

      for (const item of renderables) {
        if (item.kind === 'spark') {
          ctx.save();
          ctx.globalAlpha = item.alpha;
          ctx.fillStyle = item.color;
          ctx.shadowColor = item.color;
          ctx.shadowBlur = 10 * item.radius;
          ctx.beginPath();
          ctx.arc(item.sx, item.sy, Math.max(0.8, item.radius), 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          continue;
        }

        ctx.save();
        ctx.globalAlpha = item.alpha;

        // 1. Draw tapered luminous slipstream ribbon behind the 3D arrow
        if (item.trail.length > 2) {
          for (let i = 1; i < item.trail.length; i++) {
            const p0 = item.trail[i - 1];
            const p1 = item.trail[i];
            const progress = i / (item.trail.length - 1);
            ctx.beginPath();
            ctx.moveTo(p0.sx, p0.sy);
            ctx.lineTo(p1.sx, p1.sy);
            ctx.strokeStyle = item.palette.glow;
            ctx.lineWidth = Math.max(1, progress * item.arrowSize * 0.42);
            ctx.lineCap = 'round';
            ctx.globalAlpha = item.alpha * progress * 0.58;
            ctx.stroke();
          }

          // Crisp hot core filament inside trail
          ctx.beginPath();
          const startIdx = Math.max(0, item.trail.length - 9);
          ctx.moveTo(item.trail[startIdx].sx, item.trail[startIdx].sy);
          for (let i = startIdx + 1; i < item.trail.length; i++) {
            ctx.lineTo(item.trail[i].sx, item.trail[i].sy);
          }
          ctx.strokeStyle = item.palette.edge;
          ctx.lineWidth = Math.max(0.9, item.arrowSize * 0.12);
          ctx.lineCap = 'round';
          ctx.globalAlpha = item.alpha * 0.72;
          ctx.stroke();
        }

        // 2. Draw faceted 3D beveled arrow prism oriented along orbital tangent
        ctx.globalAlpha = item.alpha;
        ctx.translate(item.headX, item.headY);
        ctx.rotate(item.angle);

        const L = item.arrowSize * 1.45; // nose length
        const WTop = item.arrowSize * (0.68 - item.bankTilt * 0.22); // top wing span
        const WBot = item.arrowSize * (0.68 + item.bankTilt * 0.22); // bottom wing span
        const tailInset = -L * 0.38;
        const spineX = -L * 0.16;

        ctx.shadowColor = item.palette.glow;
        ctx.shadowBlur = 16 * item.scale;

        // Top/lit metallic bevel facet
        ctx.beginPath();
        ctx.moveTo(L * 0.65, 0);
        ctx.lineTo(tailInset, -WTop);
        ctx.lineTo(spineX, 0);
        ctx.closePath();
        ctx.fillStyle = item.palette.lit;
        ctx.fill();

        // Bottom/shaded dihedral bevel facet
        ctx.beginPath();
        ctx.moveTo(L * 0.65, 0);
        ctx.lineTo(spineX, 0);
        ctx.lineTo(tailInset, WBot);
        ctx.closePath();
        ctx.fillStyle = item.palette.shade;
        ctx.fill();

        // Specular ridge & crisp diamond bevel outline
        ctx.shadowBlur = 0;
        ctx.beginPath();
        ctx.moveTo(L * 0.65, 0);
        ctx.lineTo(tailInset, -WTop);
        ctx.lineTo(spineX, 0);
        ctx.lineTo(tailInset, WBot);
        ctx.closePath();
        ctx.strokeStyle = item.palette.edge;
        ctx.lineWidth = Math.max(0.8, 1.3 * item.scale);
        ctx.stroke();

        // Central spine glint
        ctx.beginPath();
        ctx.moveTo(L * 0.65, 0);
        ctx.lineTo(spineX, 0);
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = Math.max(0.9, 1.5 * item.scale);
        ctx.stroke();

        ctx.restore();
      }

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    rafId = window.requestAnimationFrame(drawFrame);

    return () => {
      window.removeEventListener('resize', resize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full z-10"
    />
  );
};
