import React from 'react';
import { Cloud, FolderLock, Link2, ShieldCheck, Table2 } from 'lucide-react';
import { normalizeFoundationSessionCode } from './sessionGuides';

interface Level2BridgeMeta {
  code: string;
  title: string;
  connectionText: string;
  modeTag: 'simulasi' | 'nyata' | 'hybrid';
}

const L2_BRIDGE_BY_CODE: Record<string, Level2BridgeMeta> = {
  'L2-P17': {
    code: 'L2-P17',
    title: 'Autentikasi Berlapis & Contoh Latihan Fiktif',
    connectionText:
      'Semua contoh sandi dan kode 6 digit di modul ini adalah simulasi latihan fiktif. Autentikasi kuat menggabungkan apa yang kamu ingat (frasa sandi) dan apa yang kamu pegang (kode 2FA).',
    modeTag: 'simulasi',
  },
  'L2-P18': {
    code: 'L2-P18',
    title: 'Sambungan P8/P13 & Etika Email (P18 + P19)',
    connectionText:
      'File PDF bernamakan standar ISO (Level 1) sekarang dikirim lewat Gmail resmi lengkap dengan Subjek jelas, salam pembuka, pengecekan lampiran sebelum kirim, dan tanda tangan penutup (materi etika P19). Gunakan Kotak Latihan Terkelola Mentor untuk percobaan awal.',
    modeTag: 'hybrid',
  },
  'L2-P20': {
    code: 'L2-P20',
    title: 'Dari Folder Lokal (Level 1) ke Penyimpanan Awan (Cloud Drive)',
    connectionText:
      'Jika folder Level 1 tersimpan di 1 komputer lab, folder Google Drive tersimpan di server Google (cloud computing) agar bisa diakses dari komputer lain — tetapi pastikan selalu Sign Out saat selesai.',
    modeTag: 'hybrid',
  },
  'L2-P21': {
    code: 'L2-P21',
    title: 'Hak Akses Aman: Restricted, Viewer, Commenter & Editor',
    connectionText:
      'Setelah menata folder cloud (P20), atur siapa yang boleh membuka. Prinsip izin secukupnya memberi Viewer/Commenter bagi pemeriksa dan menjaga General Access tetap Restricted (bukan terbuka ke semua orang).',
    modeTag: 'simulasi',
  },
  'L2-P24': {
    code: 'L2-P24',
    title: 'Dari Pemrosesan Data (L0–P2) ke Sel Google Sheets',
    connectionText:
      'Di Level 0 P2 kamu mempelajari Input → Process. Di Google Sheets, tiap kotak sel (misal B3) menampung data input rapi sebelum dihitung otomatis.',
    modeTag: 'hybrid',
  },
  'L2-P25': {
    code: 'L2-P25',
    title: 'Otomatisasi Rumus =SUM & Kolaborasi Aman',
    connectionText:
      'Daripada menghitung manual, rumus =B2*C2 dan =SUM(D2:D4) memproses seluruh angka otomatis di cloud, lalu bagikan tautan dalam mode Viewer ke akun latihan Mentor.',
    modeTag: 'hybrid',
  },
};

export function getLevel2BridgeMeta(rawCode?: string): Level2BridgeMeta {
  const norm = normalizeFoundationSessionCode(rawCode);
  if (norm && L2_BRIDGE_BY_CODE[norm]) {
    return L2_BRIDGE_BY_CODE[norm];
  }
  return {
    code: norm || 'L2',
    title: 'Pemisahan Simulasi & Praktik Akun Google Kamu',
    connectionText:
      'Gunakan Tahap 1 (Simulasi di layar ini) untuk berlatih alur kerja tanpa takut salah, lalu kerjakan Tahap 2 langsung di Google Workspace milikmu sendiri dengan folder dan izin berbagi yang aman.',
    modeTag: 'hybrid',
  };
}

export const Level2ConceptBridgePanel: React.FC<{ sessionCode?: string }> = ({
  sessionCode,
}) => {
  const meta = getLevel2BridgeMeta(sessionCode);
  const Icon =
    meta.code === 'L2-P17'
      ? ShieldCheck
      : meta.code === 'L2-P20'
        ? Cloud
        : meta.code === 'L2-P21'
          ? FolderLock
          : meta.code === 'L2-P24' || meta.code === 'L2-P25'
            ? Table2
            : Link2;

  return (
    <div className="rounded-xl border border-slate-200/80 dark:border-white/[0.1] bg-slate-50/85 dark:bg-[#131314] p-4 space-y-2.5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-bold text-[#1E293B] dark:text-white inline-flex items-center gap-1.5">
          <Icon className="w-4 h-4 text-[#C81E1E] dark:text-[#E5B94C] shrink-0" />
          <span>{meta.title}</span>
        </p>
        <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
          <span className="px-2 py-0.5 rounded-md bg-sky-100 dark:bg-sky-950/50 text-sky-800 dark:text-sky-300">
            Tahap 1: Simulasi Latihan Web
          </span>
          {meta.modeTag !== 'simulasi' && (
            <span className="px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300">
              Tahap 2: Praktik di Akun Google Kamu
            </span>
          )}
        </div>
      </div>
      <p className="text-[11px] text-slate-600 dark:text-neutral-300 leading-relaxed">
        {meta.connectionText}
      </p>
    </div>
  );
};
