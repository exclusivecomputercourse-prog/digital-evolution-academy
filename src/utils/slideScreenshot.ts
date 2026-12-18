export interface HeroSlideSnapshotInput {
  id: string;
  menuLabel: string;
  kicker: string;
  displayWord: string;
  kpiValue: string;
  kpiMeta: string;
  description: string;
  imageUrl: string;
  bgGradient: string;
  glowColor: string;
  isPortrait?: boolean;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function parseHexMatches(gradient: string): string[] {
  const matches = gradient.match(/#[0-9a-fA-F]{6}/g);
  if (matches && matches.length >= 3) return matches.slice(0, 3);
  return ['#1F1530', '#120C1F', '#07050C'];
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/**
 * Renders the currently active Hero Slide into a sharp downloadable PNG screenshot.
 */
export async function downloadHeroSlideScreenshotPng(
  slide: HeroSlideSnapshotInput
): Promise<void> {
  const portrait =
    slide.isPortrait ??
    (typeof window !== 'undefined' && window.innerWidth < 640);
  const width = portrait ? 1080 : 1600;
  const height = portrait ? 1520 : 1020;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // 1. Background Radial Gradient
  const [c1, c2, c3] = parseHexMatches(slide.bgGradient);
  const grad = ctx.createRadialGradient(
    width * 0.52,
    height * 0.44,
    30,
    width * 0.52,
    height * 0.44,
    Math.max(width, height) * 0.72
  );
  grad.addColorStop(0, c1);
  grad.addColorStop(0.55, c2);
  grad.addColorStop(1, c3);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // 2. Ambient Glow
  const glow = ctx.createRadialGradient(
    width / 2,
    height * 0.52,
    10,
    width / 2,
    height * 0.52,
    width * 0.36
  );
  glow.addColorStop(0, slide.glowColor || 'rgba(245,158,11,0.22)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // 3. Top Header (IDS Symbol + WORLD)
  const logoImg = await loadImage('/ids-symbol-dark.png');
  const padX = portrait ? 64 : 84;
  const topY = portrait ? 64 : 58;
  let textStartX = padX;
  if (logoImg) {
    const logoH = portrait ? 46 : 48;
    const logoW = (logoImg.width / Math.max(1, logoImg.height)) * logoH;
    ctx.drawImage(logoImg, padX, topY, logoW, logoH);
    textStartX = padX + logoW + 18;
  }
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `900 ${portrait ? 44 : 46}px "Plus Jakarta Sans", sans-serif`;
  ctx.textBaseline = 'middle';
  ctx.fillText('WORLD', textStartX, topY + (portrait ? 24 : 25));

  // Right KPI badge
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = `600 ${portrait ? 20 : 18}px "JetBrains Mono", monospace`;
  ctx.fillText(`${slide.kpiValue} · ${slide.kpiMeta}`, width - padX, topY + 24);
  ctx.textAlign = 'center';

  // 4. Kicker + Giant Display Word (cleanly above visual so nothing obscures text!)
  const kickerY = portrait ? 210 : 180;
  ctx.fillStyle = 'rgba(255,255,255,0.62)';
  ctx.font = `600 ${portrait ? 20 : 18}px "JetBrains Mono", monospace`;
  ctx.fillText(slide.kicker, width / 2, kickerY);

  const displayY = portrait ? 305 : 275;
  ctx.fillStyle = 'rgba(255,255,255,0.96)';
  let fontSize = portrait ? 112 : 138;
  ctx.font = `900 ${fontSize}px "Plus Jakarta Sans", sans-serif`;
  while (
    ctx.measureText(slide.displayWord).width > width - padX * 2 &&
    fontSize > 52
  ) {
    fontSize -= 6;
    ctx.font = `900 ${fontSize}px "Plus Jakarta Sans", sans-serif`;
  }
  ctx.fillText(slide.displayWord, width / 2, displayY);

  // 5. Cutout Visual (placed below DisplayWord with clear separation)
  const heroImg = await loadImage(slide.imageUrl);
  if (heroImg) {
    const maxW = portrait ? width * 0.78 : width * 0.44;
    const maxH = portrait ? height * 0.45 : height * 0.47;
    const scale = Math.min(maxW / heroImg.width, maxH / heroImg.height);
    const drawW = heroImg.width * scale;
    const drawH = heroImg.height * scale;
    const drawX = (width - drawW) / 2;
    const drawY = (portrait ? 390 : 345) + (maxH - drawH) / 2;

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.72)';
    ctx.shadowBlur = 42;
    ctx.shadowOffsetY = 22;
    ctx.drawImage(heroImg, drawX, drawY, drawW, drawH);
    ctx.restore();
  }

  // 6. Bottom Description Footer
  ctx.fillStyle = 'rgba(255,255,255,0.82)';
  ctx.font = `500 ${portrait ? 26 : 22}px "Plus Jakarta Sans", sans-serif`;
  const lines = wrapTextLines(ctx, slide.description, width - padX * 2.4);
  const startDescY = height - (portrait ? 150 : 120);
  lines.slice(0, 3).forEach((ln, i) => {
    ctx.fillText(ln, width / 2, startDescY + i * (portrait ? 36 : 32));
  });

  const slug = slide.id.replace(/[^a-z0-9-]+/gi, '-').toLowerCase();
  const dataUrl = canvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = `IDS-World-${slug}.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}
