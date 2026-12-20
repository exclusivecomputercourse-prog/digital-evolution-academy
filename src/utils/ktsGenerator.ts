export interface KtsStudentData {
  studentCode: string;
  name: string;
  email?: string;
  schoolOrigin?: string;
  gradeClass?: string;
  batchLabel?: string;
  pcLabel?: string;
  photoDataUrl?: string;
  joinedAtIso?: string;
}

export function formatJoinedDateSlash(iso?: string): string {
  const date = iso ? new Date(iso) : new Date();
  const safe = Number.isNaN(date.getTime()) ? new Date() : date;
  const dd = String(safe.getDate()).padStart(2, '0');
  const mm = String(safe.getMonth() + 1).padStart(2, '0');
  const yyyy = safe.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export function formatValidUntilId(iso?: string): string {
  const date = iso ? new Date(iso) : new Date();
  const safe = Number.isNaN(date.getTime()) ? new Date() : date;
  const endYear = safe.getFullYear() + 3;
  return `31 December ${endYear}`;
}

export function loadImageSafe(
  src: string,
  useCors = false
): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    if (useCors) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 2
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (ctx.measureText(next).width <= maxWidth) {
      current = next;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

export function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawPolygon(
  ctx: CanvasRenderingContext2D,
  pts: [number, number][],
  fill: string
) {
  if (pts.length === 0) return;
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i][0], pts[i][1]);
  }
  ctx.closePath();
  ctx.fill();
}

function drawRowIconBadge(
  ctx: CanvasRenderingContext2D,
  kind: 'id' | 'program' | 'calendar' | 'email',
  cx: number,
  cy: number,
  size: number
) {
  const half = size / 2;
  ctx.fillStyle = '#0E2240';
  drawRoundedRectPath(ctx, cx - half, cy - half, size, size, 12);
  ctx.fill();

  ctx.strokeStyle = '#FFFFFF';
  ctx.fillStyle = '#FFFFFF';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (kind === 'id') {
    drawRoundedRectPath(ctx, cx - 12, cy - 9, 24, 18, 3);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx - 5, cy - 1, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx + 2, cy - 3);
    ctx.lineTo(cx + 9, cy - 3);
    ctx.moveTo(cx + 2, cy + 2);
    ctx.lineTo(cx + 9, cy + 2);
    ctx.stroke();
  } else if (kind === 'program') {
    // Graduation cap
    ctx.beginPath();
    ctx.moveTo(cx, cy - 10);
    ctx.lineTo(cx + 14, cy - 3);
    ctx.lineTo(cx, cy + 4);
    ctx.lineTo(cx - 14, cy - 3);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - 8, cy + 1);
    ctx.lineTo(cx - 8, cy + 8);
    ctx.quadraticCurveTo(cx, cy + 12, cx + 8, cy + 8);
    ctx.lineTo(cx + 8, cy + 1);
    ctx.stroke();
  } else if (kind === 'calendar') {
    drawRoundedRectPath(ctx, cx - 11, cy - 9, 22, 19, 3);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 11, cy - 3);
    ctx.lineTo(cx + 11, cy - 3);
    ctx.moveTo(cx - 5, cy - 12);
    ctx.lineTo(cx - 5, cy - 7);
    ctx.moveTo(cx + 5, cy - 12);
    ctx.lineTo(cx + 5, cy - 7);
    ctx.stroke();
  } else {
    drawRoundedRectPath(ctx, cx - 12, cy - 9, 24, 18, 3);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 11, cy - 7);
    ctx.lineTo(cx, cy + 2);
    ctx.lineTo(cx + 11, cy - 7);
    ctx.stroke();
  }
}

export function drawThreeLayerChevron(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number
) {
  const map = (pts: [number, number][]): [number, number][] =>
    pts.map(([px, py]) => [x + px * scale, y + py * scale]);

  drawPolygon(
    ctx,
    map([
      [61, 47],
      [207, 104],
      [288, 372],
      [216, 281],
      [130, 364],
      [134, 218],
      [16, 202],
      [124, 126],
    ]),
    '#0B0B0C'
  );
  drawPolygon(
    ctx,
    map([
      [118, 25],
      [267, 84],
      [329, 324],
      [257, 238],
      [167, 318],
      [170, 184],
      [72, 173],
      [170, 98],
    ]),
    '#DC1E25'
  );
  drawPolygon(
    ctx,
    map([
      [178, 11],
      [365, 76],
      [365, 275],
      [315, 208],
      [217, 276],
      [217, 157],
      [125, 148],
      [224, 76],
    ]),
    '#EFA716'
  );
}

export async function renderKtsCanvas(
  student: KtsStudentData
): Promise<HTMLCanvasElement> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const W = 900;
  const H = 1480;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context tidak tersedia.');
  }

  // Clean White Card Background with subtle outer border
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, W, H);

  // Subtle decorative background curves on white body
  ctx.fillStyle = '#F8FAFC';
  ctx.beginPath();
  ctx.moveTo(150, 0);
  ctx.lineTo(W, 0);
  ctx.lineTo(W, 380);
  ctx.quadraticCurveTo(540, 260, 150, 420);
  ctx.closePath();
  ctx.fill();

  // Left Navy Vertical Ribbon (#0E2240)
  drawPolygon(
    ctx,
    [
      [0, 0],
      [148, 0],
      [148, 880],
      [0, 1028],
    ],
    '#0E2240'
  );

  // Gold accent vertical line + rotated STUDENT ID CARD text inside navy sidebar
  ctx.fillStyle = '#F2B01E';
  drawRoundedRectPath(ctx, 70, 392, 8, 145, 4);
  ctx.fill();

  ctx.save();
  ctx.translate(74, 675);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = '#E2E8F0';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '600 24px "Plus Jakarta Sans", "Inter", system-ui, sans-serif';
  ctx.fillText('STUDENT ID CARD', 0, 0);
  ctx.restore();

  // Left Slanted Gold Accent below navy ribbon
  drawPolygon(
    ctx,
    [
      [0, 1054],
      [148, 906],
      [148, 1068],
      [0, 1216],
    ],
    '#F2B01E'
  );

  // Top-Right Edge Diagonal Gold Slash
  drawPolygon(
    ctx,
    [
      [900, 120],
      [900, 195],
      [796, 299],
      [796, 224],
    ],
    '#F2B01E'
  );

  // Bottom-Right Corner Gold + Navy Diagonal Accents
  drawPolygon(
    ctx,
    [
      [900, 1215],
      [900, 1480],
      [635, 1480],
    ],
    '#F2B01E'
  );
  drawPolygon(
    ctx,
    [
      [900, 1265],
      [900, 1480],
      [685, 1480],
    ],
    '#0E2240'
  );

  // Top Header: Official IDS Wordmark Logo
  const [idsLogo, idsNewIcon] = await Promise.all([
    loadImageSafe('/logo-ids-baru-light.png'),
    loadImageSafe('/icon-ids-baru.png'),
  ]);
  if (idsLogo) {
    const drawW = 580;
    const drawH = Math.round(drawW * (idsLogo.height / idsLogo.width));
    const drawX = 196;
    const drawY = Math.round(156 - drawH / 2);
    ctx.drawImage(idsLogo, drawX, drawY, drawW, drawH);
  } else {
    ctx.fillStyle = '#0B0F1A';
    ctx.font = '800 31px "Plus Jakarta Sans", "Inter", system-ui, sans-serif';
    ctx.fillText('INFORMATICS &', 252, 126);
    ctx.fillText('DIGITAL SKILLS LAB', 252, 164);

    ctx.fillStyle = '#334155';
    ctx.font = '600 18px "Plus Jakarta Sans", "Inter", system-ui, sans-serif';
    ctx.fillText('TOWARD A BRIGHTER FUTURE', 252, 196);
  }

  // Center-Top Rounded Portrait Passfoto
  const photoX = 278;
  const photoY = 252;
  const photoW = 420;
  const photoH = 505;

  ctx.save();
  drawRoundedRectPath(ctx, photoX, photoY, photoW, photoH, 42);
  ctx.clip();
  const photoImg = student.photoDataUrl
    ? await loadImageSafe(
        student.photoDataUrl,
        student.photoDataUrl.startsWith('http')
      )
    : null;

  if (photoImg) {
    const srcRatio = photoImg.width / photoImg.height;
    const dstRatio = photoW / photoH;
    let sx = 0;
    let sy = 0;
    let sw = photoImg.width;
    let sh = photoImg.height;
    if (srcRatio > dstRatio) {
      sw = photoImg.height * dstRatio;
      sx = (photoImg.width - sw) / 2;
    } else {
      sh = photoImg.width / dstRatio;
      sy = (photoImg.height - sh) / 2;
    }
    ctx.drawImage(photoImg, sx, sy, sw, sh, photoX, photoY, photoW, photoH);
  } else {
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(photoX, photoY, photoW, photoH);
    ctx.fillStyle = '#94A3B8';
    ctx.beginPath();
    ctx.arc(photoX + photoW / 2, photoY + 185, 82, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(photoX + photoW / 2, photoY + 465, 155, Math.PI, 0);
    ctx.fill();
  }
  ctx.restore();

  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 3;
  drawRoundedRectPath(ctx, photoX, photoY, photoW, photoH, 42);
  ctx.stroke();

  // Student Name
  const contentX = 252;
  const maxContentW = 580;
  ctx.fillStyle = '#0E2240';
  ctx.font = '800 46px "Plus Jakarta Sans", "Inter", system-ui, sans-serif';
  const nameLines = wrapLines(ctx, student.name.toUpperCase(), maxContentW, 2);
  let cursorY = 824;
  for (const line of nameLines) {
    ctx.fillText(line, contentX, cursorY);
    cursorY += 54;
  }

  // Gold horizontal underline bar
  ctx.fillStyle = '#F2B01E';
  drawRoundedRectPath(ctx, contentX, cursorY + 4, 150, 9, 4.5);
  ctx.fill();

  // Subtitle lines
  cursorY += 48;
  ctx.fillStyle = '#0E2240';
  ctx.font = '700 25px "Plus Jakarta Sans", "Inter", system-ui, sans-serif';
  ctx.fillText('STUDENT ID CARD', contentX, cursorY);
  cursorY += 38;
  ctx.fillText('INFORMATICS & DIGITAL SKILLS LAB', contentX, cursorY);

  // 4 Info Rows: ID, Program, Valid Until, Email
  const rowStartY = cursorY + 66;
  const rowGap = 72;
  const iconX = contentX + 26;
  const labelX = contentX + 76;
  const colonX = contentX + 218;
  const valueX = contentX + 240;

  const rows: {
    kind: 'id' | 'program' | 'calendar' | 'email';
    label: string;
    value: string;
  }[] = [
    { kind: 'id', label: 'ID', value: student.studentCode },
    {
      kind: 'program',
      label: 'Program',
      value: 'Informatics & Digital Skills',
    },
    {
      kind: 'calendar',
      label: 'Valid Until',
      value: formatValidUntilId(student.joinedAtIso),
    },
    {
      kind: 'email',
      label: 'Email',
      value: student.email || '-',
    },
  ];

  rows.forEach((row, idx) => {
    const cy = rowStartY + idx * rowGap;
    drawRowIconBadge(ctx, row.kind, iconX, cy - 8, 50);

    ctx.fillStyle = '#1E293B';
    ctx.font = '600 24px "Plus Jakarta Sans", "Inter", system-ui, sans-serif';
    ctx.fillText(row.label, labelX, cy);
    ctx.fillText(':', colonX, cy);

    ctx.font =
      row.kind === 'id'
        ? '700 25px "JetBrains Mono", ui-monospace, monospace'
        : '500 24px "Plus Jakarta Sans", "Inter", system-ui, sans-serif';
    ctx.fillStyle = row.kind === 'id' ? '#0E2240' : '#1E293B';
    const valText =
      row.value.length > 32 ? row.value.slice(0, 31) + '…' : row.value;
    ctx.fillText(valText, valueX, cy);
  });

  // Bottom-left New 4-Arrow Emblem Icon
  if (idsNewIcon) {
    ctx.drawImage(idsNewIcon, 22, 1296, 114, 114);
  } else {
    drawThreeLayerChevron(ctx, 28, 1295, 0.36);
  }

  // Outer soft card frame border
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, W - 4, H - 4);

  return canvas;
}

export async function renderKtsDataUrl(
  student: KtsStudentData
): Promise<string> {
  const canvas = await renderKtsCanvas(student);
  return canvas.toDataURL('image/png');
}

export async function downloadKtsPng(student: KtsStudentData): Promise<void> {
  const dataUrl = await renderKtsDataUrl(student);
  const safeName = student.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `ID-${student.studentCode}-${safeName || 'student'}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
