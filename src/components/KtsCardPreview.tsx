import React from 'react';
import {
  Calendar,
  GraduationCap,
  IdCard,
  Mail,
  User,
} from 'lucide-react';
import {
  formatValidUntilId,
  KtsStudentData,
} from '../utils/ktsGenerator';

interface KtsCardPreviewProps {
  student: KtsStudentData;
  compact?: boolean;
}

export const KtsCardPreview: React.FC<KtsCardPreviewProps> = ({
  student,
  compact = false,
}) => {
  const validUntil = formatValidUntilId(student.joinedAtIso);

  return (
    <div
      className={`relative bg-white text-slate-900 rounded-2xl border border-slate-200 shadow-lg overflow-hidden select-none ${
        compact ? 'w-[248px]' : 'w-[296px] sm:w-[320px]'
      } aspect-[9/14.8]`}
    >
      {/* Decorative Geometric Stripes & Left Navy/Gold Ribbon */}
      <svg
        viewBox="0 0 900 1480"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        <path
          d="M 150 0 L 900 0 L 900 380 Q 540 260 150 420 Z"
          fill="#F8FAFC"
        />
        {/* Left Navy Ribbon */}
        <polygon points="0,0 148,0 148,880 0,1028" fill="#0E2240" />
        {/* Left Slanted Gold Accent */}
        <polygon points="0,1054 148,906 148,1068 0,1216" fill="#F2B01E" />
        {/* Top-Right Gold Slash */}
        <polygon points="900,120 900,195 796,299 796,224" fill="#F2B01E" />
        {/* Bottom-Right Gold + Navy Triangle */}
        <polygon points="900,1215 900,1480 635,1480" fill="#F2B01E" />
        <polygon points="900,1265 900,1480 685,1480" fill="#0E2240" />
      </svg>

      {/* Left Vertical Rotated Label inside Navy Ribbon */}
      <div className="absolute left-0 top-0 w-[16.4%] h-[62%] flex flex-col items-center justify-center gap-3 pointer-events-none z-10">
        <span className="w-[3px] h-11 rounded-full bg-[#F2B01E]" />
        <span
          className={`${
            compact ? 'text-[7.5px]' : 'text-[9.5px]'
          } font-semibold tracking-[0.18em] text-slate-200 whitespace-nowrap -rotate-90 mt-6`}
        >
          STUDENT ID CARD
        </span>
      </div>

      {/* Main Right Content Body */}
      <div
        className={`relative z-10 ml-[16.4%] h-full flex flex-col justify-between ${
          compact ? 'px-3.5 pt-4 pb-5' : 'px-5 pt-5 pb-6'
        }`}
      >
        {/* Top Brand Header: IDS Emblem + INFORMATICS & DIGITAL SKILLS LAB */}
        <div className="flex items-center justify-center gap-2 pt-1">
          <img
            src="/ids-symbol-light.png"
            alt="Logo IDS"
            className={`${compact ? 'h-7' : 'h-9'} w-auto object-contain shrink-0`}
          />
          <div className="min-w-0 leading-tight">
            <p
              className={`${
                compact ? 'text-[8.5px]' : 'text-[10.5px]'
              } font-extrabold text-[#0B0F1A] tracking-tight`}
            >
              INFORMATICS &amp;
              <br />
              DIGITAL SKILLS LAB
            </p>
            <p
              className={`${
                compact ? 'text-[5.5px]' : 'text-[6.8px]'
              } font-semibold text-slate-600 tracking-wide`}
            >
              TOWARD A BRIGHTER FUTURE
            </p>
          </div>
        </div>

        {/* Center Rounded Portrait Passfoto */}
        <div className="flex justify-center">
          <div
            className={`${
              compact
                ? 'w-[122px] h-[146px] rounded-2xl'
                : 'w-[146px] h-[176px] rounded-[20px]'
            } overflow-hidden border border-slate-200 bg-slate-200 shadow-xs flex items-center justify-center`}
          >
            {student.photoDataUrl ? (
              <img
                src={student.photoDataUrl}
                alt={`Foto ${student.name}`}
                className="w-full h-full object-cover"
              />
            ) : (
              <User className="w-14 h-14 text-slate-400" />
            )}
          </div>
        </div>

        {/* Student Name + Gold Bar + KTS Label */}
        <div className={compact ? 'space-y-1.5' : 'space-y-2'}>
          <div>
            <p
              className={`${
                compact ? 'text-[13px]' : 'text-[16px]'
              } font-extrabold text-[#0E2240] leading-tight uppercase line-clamp-2`}
            >
              {student.name}
            </p>
            <div
              className={`${
                compact ? 'w-10 h-1 mt-1' : 'w-14 h-1 mt-1.5'
              } rounded-full bg-[#F2B01E]`}
            />
          </div>

          <div
            className={`${
              compact ? 'text-[7.5px]' : 'text-[9.5px]'
            } font-bold text-[#0E2240] leading-snug tracking-tight`}
          >
            <p>KARTU TANDA SISWA</p>
            <p>INFORMATICS &amp; DIGITAL SKILLS LAB</p>
          </div>

          {/* 4 Structured Metadata Rows: ID, Program, Berlaku, Email */}
          <div
            className={`${
              compact ? 'pt-1 space-y-1.5 text-[8px]' : 'pt-1.5 space-y-2 text-[9.5px]'
            } text-slate-800`}
          >
            <div className="flex items-center gap-2">
              <span
                className={`${
                  compact ? 'w-4 h-4' : 'w-5 h-5'
                } rounded-md bg-[#0E2240] text-white inline-flex items-center justify-center shrink-0`}
              >
                <IdCard className={compact ? 'w-2.5 h-2.5' : 'w-3 h-3'} />
              </span>
              <span className="w-11 font-semibold shrink-0">ID</span>
              <span className="font-mono font-bold text-[#0E2240] truncate">
                : {student.studentCode}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span
                className={`${
                  compact ? 'w-4 h-4' : 'w-5 h-5'
                } rounded-md bg-[#0E2240] text-white inline-flex items-center justify-center shrink-0`}
              >
                <GraduationCap className={compact ? 'w-2.5 h-2.5' : 'w-3 h-3'} />
              </span>
              <span className="w-11 font-semibold shrink-0">Program</span>
              <span className="truncate">: Informatics &amp; Digital Skills</span>
            </div>

            <div className="flex items-center gap-2">
              <span
                className={`${
                  compact ? 'w-4 h-4' : 'w-5 h-5'
                } rounded-md bg-[#0E2240] text-white inline-flex items-center justify-center shrink-0`}
              >
                <Calendar className={compact ? 'w-2.5 h-2.5' : 'w-3 h-3'} />
              </span>
              <span className="w-11 font-semibold shrink-0">Berlaku</span>
              <span className="truncate">: {validUntil}</span>
            </div>

            <div className="flex items-center gap-2">
              <span
                className={`${
                  compact ? 'w-4 h-4' : 'w-5 h-5'
                } rounded-md bg-[#0E2240] text-white inline-flex items-center justify-center shrink-0`}
              >
                <Mail className={compact ? 'w-2.5 h-2.5' : 'w-3 h-3'} />
              </span>
              <span className="w-11 font-semibold shrink-0">Email</span>
              <span className="truncate">: {student.email || '-'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom-Left 3-Layer Chevron Icon */}
      <img
        src="/favicon.svg"
        alt=""
        aria-hidden="true"
        className={`absolute ${
          compact ? 'left-2 bottom-2.5 w-8 h-8' : 'left-2.5 bottom-3 w-10 h-10'
        } object-contain pointer-events-none z-20`}
      />
    </div>
  );
};
