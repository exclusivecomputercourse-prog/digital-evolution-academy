import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Camera,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Eraser,
  ExternalLink,
  FileText,
  FolderKanban,
  HelpCircle,
  PenTool,
  Table2,
  X,
} from 'lucide-react';
import { LEVEL3_MODULE_SPECS } from '../data/level3ModulesData';
import { Level3ModuleKind } from '../types/lms';
import { Level3LightVirtualLab } from '../features/foundation/Level3LightVirtualLab';
import { useFeatureFlags } from '../config/featureFlags';

export const KopAndEsignKit: React.FC = () => {
  const kopCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const signCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [kopPreviewUrl, setKopPreviewUrl] = useState<string>('');
  const [kopDownloaded, setKopDownloaded] = useState(false);
  const [hasSignature, setHasSignature] = useState(false);
  const [signDownloaded, setSignDownloaded] = useState(false);

  useEffect(() => {
    const canvas = kopCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);

    // Emblem kiri (IDS crest)
    ctx.fillStyle = '#C81E1E';
    ctx.fillRect(48, 38, 136, 136);
    ctx.strokeStyle = '#E5B94C';
    ctx.lineWidth = 6;
    ctx.strokeRect(58, 48, 116, 116);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 46px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('IDS', 116, 108);

    // Teks Kop Instansi
    ctx.textAlign = 'center';
    ctx.fillStyle = '#475569';
    ctx.font = '600 22px Arial, sans-serif';
    ctx.fillText(
      'LEMBAGA PENDIDIKAN INFORMATIKA & KOMPUTER',
      w / 2 + 56,
      58
    );

    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 38px Arial, sans-serif';
    ctx.fillText('INFORMATICS & DIGITAL SKILLS (IDS) LAB', w / 2 + 56, 104);

    ctx.fillStyle = '#334155';
    ctx.font = 'normal 20px Arial, sans-serif';
    ctx.fillText(
      'Jl. Pendidikan Digital No. 12, Kota Bandung · Telp. (022) 555-0123',
      w / 2 + 56,
      144
    );

    ctx.fillStyle = '#C81E1E';
    ctx.font = '600 18px Arial, sans-serif';
    ctx.fillText(
      'Website: www.idslab.sch.id · Email: admin@idslab.sch.id',
      w / 2 + 56,
      174
    );

    // Garis pembatas ganda resmi di bawah Kop
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(48, 206, w - 96, 6);
    ctx.fillStyle = '#C81E1E';
    ctx.fillRect(48, 217, w - 96, 2.5);

    setKopPreviewUrl(canvas.toDataURL('image/png'));
  }, []);

  const triggerDownload = (dataUrl: string, filename: string) => {
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const getRelativePoint = (
    e: React.PointerEvent<HTMLCanvasElement>,
    canvas: HTMLCanvasElement
  ) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handleSignDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = signCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.setPointerCapture(e.pointerId);
    const { x, y } = getRelativePoint(e, canvas);
    drawingRef.current = true;
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const handleSignMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const canvas = signCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { x, y } = getRelativePoint(e, canvas);
    ctx.lineTo(x, y);
    ctx.stroke();
    if (!hasSignature) setHasSignature(true);
    setSignDownloaded(false);
  };

  const handleSignUp = () => {
    drawingRef.current = false;
  };

  const handleClearSign = () => {
    const canvas = signCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasSignature(false);
    setSignDownloaded(false);
  };

  const handleDownloadSign = () => {
    const canvas = signCanvasRef.current;
    if (!canvas || !hasSignature) return;
    triggerDownload(canvas.toDataURL('image/png'), 'E-Sign_Siswa.png');
    setSignDownloaded(true);
  };

  return (
    <section className="rounded-2xl border border-slate-200/90 dark:border-white/[0.1] bg-slate-50/80 dark:bg-[#131314] p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#B45309] dark:text-[#E5B94C]">
            Kit Surat Resmi: Download Gambar Kop &amp; Buat E-Sign
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-neutral-400">
            Unduh kedua gambar PNG di bawah lalu sisipkan ke Google Docs lewat{' '}
            <strong className="text-[#1E293B] dark:text-white">
              Insert → Image → Upload from computer
            </strong>
            .
          </p>
        </div>
      </div>

      <canvas ref={kopCanvasRef} width={1400} height={240} className="hidden" />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {/* 1. Kop Surat Resmi */}
        <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1C1D20] p-3.5 space-y-2.5 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#1E293B] dark:text-white">
                1. Gambar Kop Surat Resmi (.PNG)
              </span>
              {kopDownloaded && (
                <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                  Terunduh ✓
                </span>
              )}
            </div>
            {kopPreviewUrl && (
              <div className="rounded-lg border border-slate-200 bg-white p-2">
                <img
                  src={kopPreviewUrl}
                  alt="Pratinjau Kop Surat IDS Lab"
                  className="w-full h-auto rounded"
                />
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={!kopPreviewUrl}
            onClick={() => {
              if (!kopPreviewUrl) return;
              triggerDownload(kopPreviewUrl, 'Kop_Surat_IDS_Lab.png');
              setKopDownloaded(true);
            }}
            className="w-full h-9 px-3 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>
              {kopDownloaded
                ? 'Download Ulang Kop Surat (.PNG)'
                : 'Download Kop Surat (.PNG)'}
            </span>
          </button>
        </div>

        {/* 2. Papan E-Sign Siswa */}
        <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1C1D20] p-3.5 space-y-2.5 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#1E293B] dark:text-white inline-flex items-center gap-1.5">
                <PenTool className="w-3.5 h-3.5 text-[#C81E1E] dark:text-[#E5B94C]" />
                <span>2. Buat E-Sign Tanda Tangan (.PNG)</span>
              </span>
              {signDownloaded && (
                <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                  Terunduh ✓
                </span>
              )}
            </div>

            <div className="relative rounded-lg border border-dashed border-slate-300 bg-white overflow-hidden">
              <canvas
                ref={signCanvasRef}
                width={480}
                height={150}
                onPointerDown={handleSignDown}
                onPointerMove={handleSignMove}
                onPointerUp={handleSignUp}
                onPointerLeave={handleSignUp}
                className="w-full h-24 touch-none cursor-crosshair block"
              />
              {!hasSignature && (
                <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-[11px] text-slate-400">
                  Tanda tangan di sini pakai mouse / touchpad
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleClearSign}
              className="h-9 px-3 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#131314] text-xs font-semibold text-slate-600 dark:text-neutral-300 inline-flex items-center gap-1 cursor-pointer"
            >
              <Eraser className="w-3.5 h-3.5" />
              <span>Hapus</span>
            </button>
            <button
              type="button"
              disabled={!hasSignature}
              onClick={handleDownloadSign}
              className="flex-1 h-9 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 dark:disabled:bg-white/[0.08] dark:disabled:text-neutral-500 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download E-Sign (.PNG)</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

interface Level3FormatModalProps {
  kind: Level3ModuleKind;
  canOpenMentorDashboard?: boolean;
  hasActiveHelpRequest?: boolean;
  foundationHelpEnabled?: boolean;
  onRequestMentorHelp?: (note: string) => void;
  onOpenMentorDashboard?: () => void;
  onClose: () => void;
}

export const Level3FormatModal: React.FC<Level3FormatModalProps> = ({
  kind,
  canOpenMentorDashboard = false,
  hasActiveHelpRequest = false,
  foundationHelpEnabled,
  onRequestMentorHelp,
  onOpenMentorDashboard,
  onClose,
}) => {
  const { foundationHelp } = useFeatureFlags();
  const showFoundationHelp = foundationHelpEnabled ?? foundationHelp;
  const spec = LEVEL3_MODULE_SPECS[kind];
  const [copied, setCopied] = useState(false);
  const [helpNote, setHelpNote] = useState('');
  const [helpSentLocal, setHelpSentLocal] = useState(false);
  const [selectedCell, setSelectedCell] = useState<{
    address: string;
    value: string;
    formula?: string;
    note?: string;
  } | null>(null);

  useEffect(() => {
    const firstHint = spec.tablePreview?.formulaHints[0];
    if (firstHint) {
      setSelectedCell({
        address: firstHint.cell,
        value: firstHint.formula,
        formula: firstHint.formula,
        note: firstHint.note,
      });
    } else {
      setSelectedCell(null);
    }
  }, [kind, spec]);

  const HeaderIcon =
    spec.appKind === 'docs'
      ? FileText
      : spec.appKind === 'sheets'
        ? Table2
        : FolderKanban;

  const handleCopyTemplate = async () => {
    try {
      await navigator.clipboard.writeText(spec.copyContent);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="l3-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.1] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-20 bg-white/95 dark:bg-[#1E1F20]/95 backdrop-blur-md px-6 py-5 border-b border-slate-200/80 dark:border-white/[0.08] flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-[#C81E1E]/[0.09] dark:bg-[#E5B94C]/15 text-[#C81E1E] dark:text-[#E5B94C] flex items-center justify-center shrink-0">
              <HeaderIcon className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-0.5">
                <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/[0.08] font-mono text-[11px] font-bold text-[#C81E1E] dark:text-[#E5B94C]">
                  {spec.code}
                </span>
                <span className="text-[11px] font-semibold text-slate-500 dark:text-neutral-400">
                  Panduan Format Contoh &amp; Data Siap Salin
                </span>
              </div>
              <h2
                id="l3-modal-title"
                className="text-base sm:text-lg font-bold text-[#1E293B] dark:text-white leading-snug"
              >
                {spec.title}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-neutral-400">
                {spec.summary}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={`Tutup panduan ${spec.code}`}
            className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 dark:text-neutral-500 dark:hover:text-neutral-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 sm:p-7 space-y-5">
          {/* Virtual Lab Ringan Interaktif per Materi L3 (Paket F, dikendalikan flag foundationHelp) */}
          {showFoundationHelp && <Level3LightVirtualLab sessionCode={spec.code} />}

          {spec.hasKopAndEsignKit && <KopAndEsignKit />}

          {/* Aturan Utama */}
          <section className="rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#131314] p-4 space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#B45309] dark:text-[#E5B94C]">
              Yang Harus Diperhatikan (Aturan Utama)
            </h3>
            <ul className="space-y-1.5 text-xs text-slate-600 dark:text-neutral-300 leading-relaxed">
              {spec.formatSpecs.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="mt-1 w-1.5 h-1.5 rounded-full bg-[#C81E1E] dark:bg-[#E5B94C] shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Pratinjau Visual Format (Dokumen / Spreadsheet) */}
          <section className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-neutral-400">
                Contoh Bentuk Jadi (Siap Salin &amp; Tiru)
              </h3>
              <button
                type="button"
                onClick={handleCopyTemplate}
                className={`h-8 px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 border transition-colors cursor-pointer ${
                  copied
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white dark:bg-[#131314] text-[#1E293B] dark:text-white border-slate-200 dark:border-white/15 hover:border-[#C81E1E] dark:hover:border-[#E5B94C]'
                }`}
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-[#C81E1E] dark:text-[#E5B94C]" />
                )}
                <span>{copied ? 'Berhasil Disalin ✓' : spec.copyLabel}</span>
              </button>
            </div>

            <div className="rounded-lg border border-sky-300/70 dark:border-sky-500/30 bg-sky-50/70 dark:bg-sky-950/20 px-3 py-2 text-[11px] text-sky-900 dark:text-sky-200">
              {spec.appKind === 'sheets' ? (
                <span>
                  <strong>Tips Tempel ke Google Sheets:</strong> Klik tombol Salin di atas → buka Google Sheets → klik <strong>1 kali saja</strong> di sel <strong>A1</strong> (jangan klik 2× ke dalam sel) → tekan <strong>Ctrl+V</strong> agar tabel otomatis terbagi rapi ke tiap kolom.
                </span>
              ) : spec.appKind === 'docs' ? (
                <span>
                  <strong>Tips Tempel ke Google Docs:</strong> Klik tombol Salin di atas → buka Google Docs (<strong>Blank document</strong>) → ubah judul file di kiri atas → tekan <strong>Ctrl+V</strong> di halaman putih.
                </span>
              ) : (
                <span>
                  <strong>Tips Folder Ujian:</strong> Satukan file Docs &amp; Sheets latihan ke <strong>1 folder khusus</strong> di Google Drive sebelum diambil screenshot-nya.
                </span>
              )}
            </div>

            {spec.previewKind === 'doc' && spec.docPreview && (
              <div className="rounded-xl border border-slate-300/80 dark:border-white/15 bg-white text-slate-900 p-5 sm:p-6 shadow-sm space-y-3 font-sans">
                {spec.docPreview.headerCenter && (
                  <div className="text-center border-b-2 border-slate-800 pb-2.5 space-y-0.5">
                    {spec.docPreview.headerCenter.map((line, i) => (
                      <p
                        key={i}
                        className={
                          i === 0
                            ? 'text-xs sm:text-sm font-bold tracking-wide text-slate-900'
                            : 'text-[11px] text-slate-600'
                        }
                      >
                        {line}
                      </p>
                    ))}
                  </div>
                )}

                <div className="space-y-1 text-xs leading-relaxed font-mono whitespace-pre-wrap text-slate-800">
                  {spec.docPreview.lines.map((ln, idx) => (
                    <p key={idx} className={ln === '' ? 'h-2' : ''}>
                      {ln}
                    </p>
                  ))}
                </div>

                {spec.docPreview.footerRight && (
                  <div className="pt-3 flex justify-end">
                    <div className="text-center text-xs text-slate-800 space-y-6">
                      {spec.docPreview.footerRight.map((f, i) => (
                        <p key={i} className={i === 1 ? 'font-bold' : ''}>
                          {f}
                        </p>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {spec.previewKind === 'table' && spec.tablePreview && (
              <div className="space-y-3">
                {/* Interactive fx Formula Bar (Spreadsheet Simulation for Level 3) */}
                <div className="rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#0D1119] overflow-hidden">
                  <div className="flex items-center gap-2 px-3 py-2 border-b border-slate-200 dark:border-white/10 bg-slate-100/90 dark:bg-[#131926] text-xs">
                    <span className="px-2 py-0.5 rounded bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/15 font-mono font-bold text-[#1E293B] dark:text-[#E5B94C] min-w-[3.2rem] text-center">
                      {selectedCell?.address ?? 'A2'}
                    </span>
                    <span className="font-mono italic font-bold text-slate-400 select-none">
                      fx
                    </span>
                    <div className="flex-1 font-mono text-xs text-[#1E293B] dark:text-emerald-300 truncate select-none">
                      {selectedCell?.formula ?? selectedCell?.value ?? 'Klik sel di bawah untuk melihat isi atau rumus fx'}
                    </div>
                  </div>
                  {selectedCell?.note && (
                    <div className="px-3 py-1.5 text-[11px] text-emerald-800 dark:text-emerald-300 bg-emerald-50/70 dark:bg-emerald-950/25 border-b border-slate-200/70 dark:border-white/10">
                      <strong>Penjelasan sel {selectedCell.address}:</strong> {selectedCell.note}
                    </div>
                  )}

                  <div className="overflow-x-auto bg-white dark:bg-[#131314]">
                    <table className="w-full text-xs text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-200/70 dark:bg-white/[0.08] border-b border-slate-200 dark:border-white/10 text-[10px] font-mono text-slate-500 dark:text-neutral-400">
                          <th className="py-1 px-2 border-r border-slate-200 dark:border-white/10 w-8 text-center">
                            #
                          </th>
                          {spec.tablePreview.columns.map((_, idx) => (
                            <th
                              key={`col-letter-${idx}`}
                              className="py-1 px-3 text-center border-r border-slate-200/70 dark:border-white/10 last:border-r-0"
                            >
                              {String.fromCharCode(65 + idx)}
                            </th>
                          ))}
                        </tr>
                        <tr className="bg-slate-100 dark:bg-white/[0.05] border-b border-slate-200 dark:border-white/10">
                          <td className="py-2 px-2 text-center font-mono text-[10px] font-bold text-slate-400 border-r border-slate-200 dark:border-white/10">
                            1
                          </td>
                          {spec.tablePreview.columns.map((col, idx) => (
                            <th
                              key={idx}
                              className="py-2 px-3 font-bold text-[#1E293B] dark:text-white whitespace-nowrap border-r border-slate-200/70 dark:border-white/10 last:border-r-0"
                            >
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                        {spec.tablePreview.rows.map((row, rIdx) => {
                          const excelRow = rIdx + 2;
                          return (
                            <tr key={rIdx}>
                              <td className="py-2 px-2 text-center font-mono text-[10px] font-bold text-slate-400 bg-slate-50/70 dark:bg-white/[0.03] border-r border-slate-200 dark:border-white/10">
                                {excelRow}
                              </td>
                              {row.map((cell, cIdx) => {
                                const colLetter = String.fromCharCode(65 + cIdx);
                                const address = `${colLetter}${excelRow}`;
                                const matchingHint = spec.tablePreview?.formulaHints.find(
                                  (fh) =>
                                    fh.cell.toUpperCase() === address ||
                                    fh.cell.toUpperCase().startsWith(`${colLetter}${excelRow}`)
                                );
                                const isSelected = selectedCell?.address === address;
                                return (
                                  <td
                                    key={cIdx}
                                    onClick={() =>
                                      setSelectedCell({
                                        address,
                                        value: cell,
                                        formula: matchingHint?.formula,
                                        note: matchingHint?.note,
                                      })
                                    }
                                    title={`Klik untuk melihat sel ${address} di bilah fx`}
                                    className={`py-2 px-3 font-mono text-[11px] whitespace-nowrap border-r border-slate-100 dark:border-white/[0.06] last:border-r-0 cursor-pointer transition-colors ${
                                      isSelected
                                        ? 'ring-2 ring-inset ring-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 font-bold'
                                        : matchingHint
                                          ? 'bg-emerald-50/40 dark:bg-emerald-950/15 text-emerald-800 dark:text-emerald-300 font-semibold hover:bg-emerald-50'
                                          : 'text-slate-700 dark:text-neutral-200 hover:bg-slate-50 dark:hover:bg-white/[0.04]'
                                    }`}
                                  >
                                    {cell}
                                  </td>
                                );
                              })}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {spec.tablePreview.formulaHints.length > 0 && (
                  <div className="rounded-xl border border-emerald-300/70 dark:border-emerald-500/35 bg-emerald-50/70 dark:bg-emerald-950/20 p-3.5 space-y-1.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                      Panduan Rumus / Aturan Kunci (Klik sel tabel di atas untuk melihat di bilah fx)
                    </p>
                    <div className="space-y-1">
                      {spec.tablePreview.formulaHints.map((fh, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() =>
                            setSelectedCell({
                              address: fh.cell,
                              value: fh.formula,
                              formula: fh.formula,
                              note: fh.note,
                            })
                          }
                          className="w-full text-left text-xs text-emerald-900 dark:text-emerald-200 flex flex-wrap items-center gap-2 rounded-lg px-2 py-1 hover:bg-emerald-100/80 dark:hover:bg-emerald-900/30 transition-colors cursor-pointer"
                        >
                          <span className="px-1.5 py-0.5 rounded bg-emerald-200/70 dark:bg-emerald-900/60 font-mono text-[11px] font-bold">
                            {fh.cell}
                          </span>
                          <code className="font-mono font-bold text-[#1E293B] dark:text-white select-none">
                            {fh.formula}
                          </code>
                          <span className="text-[11px] opacity-85">
                            — {fh.note}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Langkah Kerja & Capture */}
          <section className="rounded-xl border border-amber-300/80 dark:border-[#E5B94C]/35 bg-amber-50/60 dark:bg-[#E5B94C]/[0.06] p-4 space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#B45309] dark:text-[#E5B94C] flex items-center gap-1.5">
              <Camera className="w-3.5 h-3.5" />
              <span>Panduan Langkah demi Langkah (Ikuti Urut dari No. 1)</span>
            </h3>
            <ol className="space-y-2">
              {spec.steps.map((st, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 rounded-xl border border-amber-200/80 dark:border-white/[0.08] bg-white/85 dark:bg-[#1C1D20] px-3.5 py-2.5 text-xs text-[#1E293B] dark:text-neutral-200 leading-relaxed"
                >
                  <span className="w-5 h-5 rounded-md bg-[#C81E1E]/10 dark:bg-[#E5B94C]/15 text-[#C81E1E] dark:text-[#E5B94C] font-mono text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span>{st}</span>
                </li>
              ))}
            </ol>
          </section>

          {/* Catatan Tanya Mentor & Kirim ke Dashboard Mentor */}
          <section className="rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#131314] p-4 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="space-y-1">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#1E293B] dark:text-white flex items-center gap-1.5">
                  <HelpCircle className="w-4 h-4 text-[#C81E1E] dark:text-[#E5B94C]" />
                  <span>Masih Bingung / Kurang Dimengerti? Tanya Mentor</span>
                </h3>
                <p className="text-xs text-slate-600 dark:text-neutral-300 leading-relaxed">
                  Jika ada langkah atau rumus yang belum dipahami, jangan menebak sendiri — tulis pertanyaan singkat lalu klik tombol{' '}
                  <strong>Tanya Mentor</strong> agar panggilan bantuan langsung muncul di <strong>Dashboard Mentor</strong>.
                </p>
              </div>
              {(hasActiveHelpRequest || helpSentLocal) && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-300/70 text-emerald-700 dark:text-emerald-300 text-[11px] font-semibold shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Terkirim ke Dashboard Mentor ✓</span>
                </span>
              )}
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <input
                type="text"
                value={helpNote}
                onChange={(e) => setHelpNote(e.target.value)}
                placeholder="Tulis bagian yang kurang dimengerti (opsional, mis. langkah 3 / rumus error)..."
                className="flex-1 h-9 px-3 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1C1D20] text-xs text-[#1E293B] dark:text-white focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
              />
              <button
                type="button"
                onClick={() => {
                  onRequestMentorHelp?.(helpNote);
                  setHelpSentLocal(true);
                }}
                className="h-9 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white/[0.14] dark:hover:bg-white/[0.22] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>Tanya Mentor (Kirim ke Dashboard Mentor)</span>
              </button>

              {canOpenMentorDashboard && onOpenMentorDashboard && (
                <button
                  type="button"
                  onClick={onOpenMentorDashboard}
                  className="h-9 px-3.5 rounded-xl border border-[#C81E1E]/40 dark:border-[#E5B94C]/40 bg-white dark:bg-[#1C1D20] text-[#C81E1E] dark:text-[#E5B94C] text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>Buka Dashboard Mentor</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </section>

          {/* Footer Buttons */}
          <div className="pt-3 border-t border-slate-200/70 dark:border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <a
              href={spec.appUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="h-10 px-4 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>{spec.appButtonLabel}</span>
            </a>

            <button
              type="button"
              onClick={onClose}
              className="h-10 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Tutup &amp; Tempel Capture di Kartu</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
