import { PASSING_SCORE_THRESHOLD } from '../data/mockData';
import { CurriculumLevel, StudentRecord } from '../types/lms';
import {
  drawPolygon,
  drawRoundedRectPath,
  loadImageSafe,
} from './ktsGenerator';
import { normalizeSchoolOrigin } from './schoolName';

export interface CertificateRenderInput {
  student: StudentRecord;
  levelMeta: CurriculumLevel;
  score: number;
  issuedDateIso?: string;
}

const FONT_SANS = '"Plus Jakarta Sans", "Calibri", "Segoe UI", sans-serif';
const FONT_SERIF_ITALIC = 'italic 600';
const FONT_SERIF_FAMILY = '"Georgia", "Times New Roman", serif';

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function formatCertificateDateUpper(iso?: string): string {
  const date = iso ? new Date(iso) : new Date();
  const safeDate = Number.isNaN(date.getTime()) ? new Date() : date;
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
    .format(safeDate)
    .toUpperCase();
}

function getCurriculumRangeLabel(levelMeta: CurriculumLevel): string {
  if (
    levelMeta.id.startsWith('accelerate-tier-') ||
    levelMeta.id.startsWith('accelerate-vip-')
  ) {
    return `${levelMeta.semesterTag} · Lulus ≥ ${PASSING_SCORE_THRESHOLD}%`;
  }
  const codes = levelMeta.practiceSteps
    .map((step) => step.split(':')[0]?.trim())
    .filter(Boolean);
  if (codes.length >= 2) {
    return `Pertemuan ${codes[0]} s.d. ${codes[codes.length - 1]} · Lulus ≥ ${PASSING_SCORE_THRESHOLD}%`;
  }
  if (codes.length === 1) {
    return `Pertemuan ${codes[0]} · Lulus ≥ ${PASSING_SCORE_THRESHOLD}%`;
  }
  return `Level ${levelMeta.level} (${levelMeta.sessionCount} Pertemuan) · Lulus ≥ ${PASSING_SCORE_THRESHOLD}%`;
}

export async function renderCertificateCanvas(
  input: CertificateRenderInput
): Promise<HTMLCanvasElement> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const [idsLogoImg, signatureImg] = await Promise.all([
    loadImageSafe('/logo-ids-baru-light.png'),
    loadImageSafe('/mentor-signature-muslih.png'),
  ]);

  const W = 1920;
  const H = 1358;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context tidak tersedia di browser.');
  }

  const { student, levelMeta, score, issuedDateIso } = input;
  const issueYear = (issuedDateIso ? new Date(issuedDateIso) : new Date()).getFullYear();
  const isAccelerateCert = levelMeta.id.startsWith('accelerate-tier-');
  const isVipCert = levelMeta.id.startsWith('accelerate-vip-');
  const certNumber = isVipCert
    ? `IDS/VIP/${student.studentCode}/${issueYear}`
    : isAccelerateCert
      ? `IDS/ACC-T${levelMeta.level}/${student.studentCode}/${issueYear}`
      : `IDS/L${String(levelMeta.level).padStart(2, '0')}/${student.studentCode}/${issueYear}`;

  const NAVY = '#154378';
  const DARK = '#1E293B';
  const MUTED = '#475569';
  const GOLD = '#EFA716';
  const TEAL = '#0F766E';

  // Warm Ivory Paper Background (#FAF7F0)
  ctx.fillStyle = '#FAF7F0';
  ctx.fillRect(0, 0, W, H);

  // Bottom Two-Tone Diagonal Bar
  const barH = 54;
  const barY = H - barH;
  const splitX = 640;
  drawPolygon(
    ctx,
    [
      [0, barY],
      [splitX + 48, barY],
      [splitX, H],
      [0, H],
    ],
    '#D04826'
  );
  drawPolygon(
    ctx,
    [
      [splitX + 48, barY],
      [splitX + 68, barY],
      [splitX + 20, H],
      [splitX, H],
    ],
    GOLD
  );
  drawPolygon(
    ctx,
    [
      [splitX + 68, barY],
      [W, barY],
      [W, H],
      [splitX + 20, H],
    ],
    NAVY
  );

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  // Top-Right Brand Block: New Official Horizontal IDS Logo aligned with Competency Panel (1330..1815)
  const brandX = 1330;
  const brandW = 485;
  if (idsLogoImg && idsLogoImg.height > 0 && idsLogoImg.width > 0) {
    const drawH = Math.round(brandW * (idsLogoImg.height / idsLogoImg.width));
    const drawY = Math.round(182 - drawH / 2);
    ctx.drawImage(idsLogoImg, brandX, drawY, brandW, drawH);
  } else {
    ctx.fillStyle = DARK;
    ctx.font = `700 25px ${FONT_SANS}`;
    ctx.fillText('INFORMATICS & DIGITAL SKILLS LAB', brandX, 165);

    ctx.fillStyle = NAVY;
    ctx.font = `700 20px ${FONT_SANS}`;
    ctx.fillText('TOWARD A BRIGHTER FUTURE', brandX, 199);
  }

  // Left-Aligned Main Content (x = 150 .. 1240)
  const X0 = 150;
  const LEFT_MAX_W = 1090;

  // "CERTIFICATE of ACHIEVEMENT"
  const yHead = 226;
  ctx.fillStyle = NAVY;
  ctx.font = `800 66px ${FONT_SANS}`;
  const part1 = 'CERTIFICATE ';
  const w1 = ctx.measureText(part1).width;
  ctx.fillText(part1, X0, yHead);

  ctx.font = `${FONT_SERIF_ITALIC} 56px ${FONT_SERIF_FAMILY}`;
  const part2 = 'of ';
  const w2 = ctx.measureText(part2).width;
  ctx.fillText(part2, X0 + w1, yHead + 2);

  ctx.font = `800 66px ${FONT_SANS}`;
  ctx.fillText('ACHIEVEMENT', X0 + w1 + w2 + 4, yHead);

  // "presented to"
  ctx.fillStyle = MUTED;
  ctx.font = `italic 400 28px ${FONT_SERIF_FAMILY}`;
  ctx.fillText('presented to', X0, 342);

  // Student Name (Uppercase, scaled smoothly to stay clear of right card)
  const studentName = student.name.toUpperCase();
  let nameFontSize = 58;
  ctx.font = `800 ${nameFontSize}px ${FONT_SANS}`;
  while (ctx.measureText(studentName).width > LEFT_MAX_W && nameFontSize > 38) {
    nameFontSize -= 2;
    ctx.font = `800 ${nameFontSize}px ${FONT_SANS}`;
  }
  ctx.fillStyle = DARK;
  ctx.fillText(studentName, X0, 428);

  // Gold accent bar under name
  drawRoundedRectPath(ctx, X0, 460, 180, 7, 3);
  ctx.fillStyle = GOLD;
  ctx.fill();

  // Student Metadata Line
  ctx.fillStyle = MUTED;
  ctx.font = `500 22px ${FONT_SANS}`;
  const metaParts = [
    `ID: ${student.studentCode}`,
    normalizeSchoolOrigin(student.schoolOrigin),
    student.gradeClass ? `Kelas ${student.gradeClass}` : null,
    `Batch ${student.batch}`,
  ].filter(Boolean);
  ctx.fillText(metaParts.join('   ·   '), X0, 506);

  // "in recognition of successful completion of"
  ctx.fillStyle = MUTED;
  ctx.font = `italic 400 28px ${FONT_SERIF_FAMILY}`;
  ctx.fillText('in recognition of successful completion of', X0, 610);

  // Level Title & Core Details
  ctx.fillStyle = NAVY;
  ctx.font = `800 41px ${FONT_SANS}`;
  const headingTitle = isVipCert
    ? levelMeta.title
    : `${isAccelerateCert ? 'Tier' : 'Level'} ${levelMeta.level} — ${levelMeta.title}`;
  const levelLines = wrapCanvasText(
    ctx,
    headingTitle,
    LEFT_MAX_W
  ).slice(0, 2);
  let currY = 684;
  for (const line of levelLines) {
    ctx.fillText(line, X0, currY);
    currY += 52;
  }

  currY += 10;
  ctx.fillStyle = DARK;
  ctx.font = `500 27px ${FONT_SANS}`;
  const predicateLines = wrapCanvasText(
    ctx,
    `Predicate: ${levelMeta.badgeTitle} · Tools: ${levelMeta.toolName}`,
    LEFT_MAX_W
  ).slice(0, 2);
  for (const line of predicateLines) {
    ctx.fillText(line, X0, currY);
    currY += 38;
  }

  currY += 10;
  ctx.fillStyle = TEAL;
  ctx.font = `700 29px ${FONT_SANS}`;
  ctx.fillText(
    `Final Evaluation Score: ${score}%  (Verified Passing Standard ≥ ${PASSING_SCORE_THRESHOLD}%)`,
    X0,
    currY
  );

  currY += 44;
  ctx.fillStyle = MUTED;
  ctx.font = `500 22px ${FONT_SANS}`;
  ctx.fillText(`Certificate No: ${certNumber}`, X0, currY);

  // Footer Row under Left Column: Signature | VERIFIED Seal | Address & Date
  const sigYBase = 1142;

  // 1. Signature Block (x = 150 .. 520)
  if (signatureImg && signatureImg.height > 0) {
    const sigH = 150;
    const sigW = Math.round(signatureImg.width * (sigH / signatureImg.height));
    ctx.drawImage(signatureImg, X0 + 8, sigYBase - sigH, sigW, sigH);
  }
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(X0, sigYBase + 4);
  ctx.lineTo(X0 + 370, sigYBase + 4);
  ctx.stroke();

  ctx.fillStyle = DARK;
  ctx.font = `700 24px ${FONT_SANS}`;
  ctx.fillText('MUSLIH SOLIHIN, SE', X0, sigYBase + 38);

  ctx.fillStyle = MUTED;
  ctx.font = `500 21px ${FONT_SANS}`;
  ctx.fillText('FOUNDER & LEAD MENTOR · IDS LAB', X0, sigYBase + 68);

  // 2. VERIFIED Gold Seal (Between Signature & Address/Date)
  const sealCx = 710;
  const sealCy = sigYBase - 22;
  const sealR = 82;

  ctx.beginPath();
  ctx.arc(sealCx, sealCy, sealR, 0, Math.PI * 2);
  ctx.fillStyle = '#FEF3C7';
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(sealCx, sealCy, sealR - 11, 0, Math.PI * 2);
  ctx.strokeStyle = '#D4A73A';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#92400E';
  ctx.font = `700 20px ${FONT_SANS}`;
  ctx.fillText('VERIFIED', sealCx, sealCy - 30);

  ctx.fillStyle = '#C81E1E';
  ctx.font = `800 38px ${FONT_SANS}`;
  ctx.fillText(`${score}%`, sealCx, sealCy + 5);

  ctx.fillStyle = NAVY;
  ctx.font = `700 19px ${FONT_SANS}`;
  ctx.fillText(
    isVipCert ? 'PROGRAM VIP' : isAccelerateCert ? `TIER ${levelMeta.level}` : `LEVEL ${levelMeta.level}`,
    sealCx,
    sealCy + 39
  );

  // 3. Address & Date Block (x = 875 .. 1250)
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  const dateX = 875;
  ctx.fillStyle = DARK;
  ctx.font = `700 24px ${FONT_SANS}`;
  ctx.fillText('SUKABUMI', dateX, sigYBase - 28);

  ctx.fillStyle = MUTED;
  ctx.font = `500 22px ${FONT_SANS}`;
  ctx.fillText(formatCertificateDateUpper(issuedDateIso), dateX, sigYBase + 6);

  ctx.font = `500 21px ${FONT_SANS}`;
  ctx.fillText('Terverifikasi Sistem Portal IDS Lab', dateX, sigYBase + 42);

  // Right Column: Competency Panel (x = 1330 .. 1815, y = 305 .. 1215)
  const cardX1 = 1330;
  const cardY1 = 305;
  const cardX2 = 1815;
  const cardY2 = 1215;
  const cardW = cardX2 - cardX1;
  const cardH = cardY2 - cardY1;

  drawRoundedRectPath(ctx, cardX1, cardY1, cardW, cardH, 18);
  ctx.fillStyle = 'rgba(255, 253, 248, 0.96)';
  ctx.fill();
  ctx.strokeStyle = '#E0D4BA';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Top split Navy + Gold accent bar inside card
  drawRoundedRectPath(ctx, cardX1 + 24, cardY1 + 24, cardW - 48, 7, 3);
  ctx.fillStyle = NAVY;
  ctx.fill();
  drawRoundedRectPath(ctx, cardX1 + 24, cardY1 + 24, 116, 7, 3);
  ctx.fillStyle = GOLD;
  ctx.fill();

  const padX = cardX1 + 30;
  const innerW = cardW - 60;

  ctx.fillStyle = NAVY;
  ctx.font = `700 23px ${FONT_SANS}`;
  ctx.fillText(
    isVipCert
      ? 'KOMPETENSI TERUJI · ACCELERATE VIP'
      : isAccelerateCert
        ? `KOMPETENSI TERUJI · TIER ${levelMeta.level}`
        : `KOMPETENSI TERUJI · LEVEL ${levelMeta.level}`,
    padX,
    cardY1 + 66
  );

  ctx.fillStyle = MUTED;
  ctx.font = `500 20px ${FONT_SANS}`;
  const cardSubLines = wrapCanvasText(ctx, levelMeta.title, innerW).slice(0, 2);
  let subY = cardY1 + 96;
  for (const sl of cardSubLines) {
    ctx.fillText(sl, padX, subY);
    subY += 26;
  }

  const headerDivY = Math.max(cardY1 + 124, subY + 8);
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, headerDivY);
  ctx.lineTo(cardX2 - 30, headerDivY);
  ctx.stroke();

  // Dynamic Competencies from levelMeta.unlockedSkills (up to 4 items standard, up to 8 adaptive for Modul VIP)
  const useCompactSkillList = levelMeta.unlockedSkills.length > 4;
  const skills = levelMeta.unlockedSkills.slice(0, useCompactSkillList ? 8 : 4);
  const footBoxY1 = cardY2 - 122;
  const maxContentY = footBoxY1 - 24;
  let itemY = headerDivY + (useCompactSkillList ? 20 : 28);

  skills.forEach((skill, idx) => {
    const minRowHeight = useCompactSkillList ? 28 : 40;
    if (itemY + minRowHeight > maxContentY) return;

    const codeLabel = String(idx + 1).padStart(2, '0');
    const pillW = useCompactSkillList ? 36 : 42;
    const pillH = useCompactSkillList ? 26 : 32;
    const textOffsetX = useCompactSkillList ? 48 : 56;
    drawRoundedRectPath(ctx, padX, itemY, pillW, pillH, 8);
    ctx.fillStyle = '#E8F0FA';
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = NAVY;
    ctx.font = `700 ${useCompactSkillList ? 16 : 19}px ${FONT_SANS}`;
    ctx.fillText(codeLabel, padX + pillW / 2, itemY + pillH / 2);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = DARK;
    ctx.font = `600 ${useCompactSkillList ? 18 : 22}px ${FONT_SANS}`;
    const skillLines = wrapCanvasText(ctx, skill, innerW - textOffsetX).slice(
      0,
      useCompactSkillList ? 2 : 4
    );
    const lineStep = useCompactSkillList ? 23 : 29;
    let sy = itemY + (useCompactSkillList ? 19 : 22);
    for (const line of skillLines) {
      if (sy > maxContentY) break;
      ctx.fillText(line, padX + textOffsetX, sy);
      sy += lineStep;
    }

    itemY = sy + (useCompactSkillList ? 12 : 24);
    if (idx < skills.length - 1 && itemY + 8 < maxContentY) {
      const divOffset = useCompactSkillList ? 6 : 12;
      ctx.strokeStyle = '#F1F5F9';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(padX, itemY - divOffset);
      ctx.lineTo(cardX2 - 30, itemY - divOffset);
      ctx.stroke();
    }
  });

  // Target Outcome Mini-Note if space remains cleanly above footer pill
  if (levelMeta.targetCheckpoint && itemY + 84 < maxContentY) {
    ctx.fillStyle = NAVY;
    ctx.font = `700 17px ${FONT_SANS}`;
    ctx.fillText('TARGET OUTCOME', padX, itemY + 10);

    ctx.fillStyle = MUTED;
    ctx.font = `500 19px ${FONT_SANS}`;
    const targetLines = wrapCanvasText(
      ctx,
      levelMeta.targetCheckpoint,
      innerW
    ).slice(0, 2);
    targetLines.forEach((tl, ti) => {
      ctx.fillText(tl, padX, itemY + 38 + ti * 25);
    });
  }

  // Bottom Teal Pill inside Competency Card
  drawRoundedRectPath(ctx, padX, footBoxY1, innerW, 96, 12);
  ctx.fillStyle = '#F0FDFA';
  ctx.fill();
  ctx.strokeStyle = '#99F6E4';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = TEAL;
  ctx.font = `700 19px ${FONT_SANS}`;
  ctx.fillText('CAPAIAN KURIKULUM', padX + 18, footBoxY1 + 36);

  ctx.fillStyle = DARK;
  ctx.font = `700 20px ${FONT_SANS}`;
  ctx.fillText(
    getCurriculumRangeLabel(levelMeta),
    padX + 18,
    footBoxY1 + 70
  );

  return canvas;
}

export async function renderCertificateDataUrl(
  input: CertificateRenderInput
): Promise<string> {
  const canvas = await renderCertificateCanvas(input);
  return canvas.toDataURL('image/png');
}

export async function downloadCertificatePng(
  input: CertificateRenderInput
): Promise<void> {
  const canvas = await renderCertificateCanvas(input);
  const safeStudent = input.student.name
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  const filename = `Sertifikat_IDS_Lab_Level_${input.levelMeta.level}_${safeStudent || input.student.studentCode}.png`;

  await new Promise<void>((resolve) => {
    canvas.toBlob((blob) => {
      const url = blob
        ? URL.createObjectURL(blob)
        : canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      if (blob) {
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
      resolve();
    }, 'image/png');
  });
}
