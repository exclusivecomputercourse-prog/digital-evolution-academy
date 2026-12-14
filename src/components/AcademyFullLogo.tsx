import React from 'react';
import { BRAND_INFO } from '../data/mockData';

interface AcademyFullLogoProps {
  className?: string;
}

export const AcademyFullLogo: React.FC<AcademyFullLogoProps> = ({
  className = '',
}) => {
  return (
    <div
      className={`rounded-2xl overflow-hidden bg-white border border-slate-200/80 dark:border-white/15 shadow-xs p-2 ${className}`}
    >
      <img
        src={BRAND_INFO.logoPath}
        alt={`${BRAND_INFO.fullName} — ${BRAND_INFO.tagline}`}
        className="w-full h-auto object-contain rounded-xl"
      />
    </div>
  );
};
