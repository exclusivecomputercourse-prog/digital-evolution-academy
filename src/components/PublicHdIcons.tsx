import React from 'react';

type IconProps = { className?: string };

export const HdLoginIcon: React.FC<IconProps> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <rect x="17" y="8" width="22" height="32" rx="5" fill="#DCFCE7" />
    <rect x="21" y="12" width="14" height="24" rx="2.5" fill="#16A34A" fillOpacity="0.22" />
    <circle cx="33" cy="24" r="2" fill="#15803D" />
    <path
      d="M7 24H27M27 24L20.5 17.5M27 24L20.5 30.5"
      stroke="#FFFFFF"
      strokeWidth="4.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M7 24H27M27 24L20.5 17.5M27 24L20.5 30.5"
      stroke="#FACC15"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity="0.35"
    />
  </svg>
);

export const HdRegisterIcon: React.FC<IconProps> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <rect x="9" y="9" width="24" height="31" rx="5" fill="#FFFFFF" />
    <rect x="15" y="6" width="12" height="6" rx="3" fill="#93C5FD" />
    <rect x="14" y="17" width="14" height="3" rx="1.5" fill="#3B82F6" />
    <rect x="14" y="23" width="11" height="3" rx="1.5" fill="#93C5FD" />
    <rect x="14" y="29" width="8" height="3" rx="1.5" fill="#BFDBFE" />
    <circle cx="34" cy="32" r="9" fill="#FACC15" />
    <path
      d="M34 27.5V36.5M29.5 32H38.5"
      stroke="#1E3A8A"
      strokeWidth="3"
      strokeLinecap="round"
    />
  </svg>
);

export const HdProfileIcon: React.FC<IconProps> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <rect x="8" y="10" width="32" height="28" rx="6" fill="#FFFFFF" />
    <circle cx="20" cy="21" r="5" fill="#7C3AED" />
    <path
      d="M12.5 33C12.5 29.5 15.8 27.2 20 27.2C24.2 27.2 27.5 29.5 27.5 33"
      fill="#A78BFA"
    />
    <rect x="29" y="17" width="7" height="3" rx="1.5" fill="#C4B5FD" />
    <rect x="29" y="23" width="7" height="3" rx="1.5" fill="#DDD6FE" />
    <circle cx="35" cy="33" r="7" fill="#34D399" />
    <path
      d="M32 33L34.1 35.2L38.3 30.8"
      stroke="#FFFFFF"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const HdOwnerIcon: React.FC<IconProps> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <path
      d="M24 6L38 11.5V23.2C38 31.8 32 38.6 24 41.5C16 38.6 10 31.8 10 23.2V11.5L24 6Z"
      fill="#FEF3C7"
    />
    <path
      d="M24 9.5L34.5 13.7V23C34.5 29.7 29.9 35.1 24 37.5V9.5Z"
      fill="#FDE68A"
    />
    <path
      d="M24 16L26.5 21.1L32.1 21.9L28 25.9L29 31.5L24 28.8L19 31.5L20 25.9L15.9 21.9L21.5 21.1L24 16Z"
      fill="#D97706"
    />
  </svg>
);

export const HdMentorIcon: React.FC<IconProps> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <circle cx="24" cy="24" r="7" fill="#FFFFFF" />
    <path
      d="M12.5 39C12.5 33.8 17.6 30.5 24 30.5C30.4 30.5 35.5 33.8 35.5 39"
      fill="#CCFBF1"
    />
    <path d="M24 7L38 13L24 19L10 13L24 7Z" fill="#FACC15" />
    <path d="M35 15V22" stroke="#FDE047" strokeWidth="2.5" strokeLinecap="round" />
    <circle cx="35" cy="23.5" r="2" fill="#FEF08A" />
  </svg>
);

export const HdStudentsIcon: React.FC<IconProps> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <circle cx="31.5" cy="18.5" r="5" fill="#BAE6FD" />
    <path
      d="M24 34.5C24 30.2 27.4 27.5 31.8 27.5C36.2 27.5 39.5 30.2 39.5 34.5V37H24V34.5Z"
      fill="#7DD3FC"
    />
    <circle cx="18" cy="17.5" r="6" fill="#FFFFFF" />
    <path
      d="M8.5 36.5C8.5 31.2 12.7 27.5 18 27.5C23.3 27.5 27.5 31.2 27.5 36.5V38.5H8.5V36.5Z"
      fill="#E0F2FE"
    />
    <circle cx="18" cy="17.5" r="2.2" fill="#0284C7" fillOpacity="0.2" />
  </svg>
);

export const HdInfoIcon: React.FC<IconProps> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <circle cx="24" cy="24" r="16" fill="#FFFFFF" />
    <circle cx="24" cy="15.5" r="2.8" fill="#E11D48" />
    <rect x="21.3" y="21" width="5.4" height="14" rx="2.7" fill="#E11D48" />
  </svg>
);

export const HdVisionIcon: React.FC<IconProps> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <circle cx="24" cy="24" r="16" fill="#FFFFFF" />
    <circle cx="24" cy="24" r="12" fill="#FEF3C7" />
    <path d="M29.5 16.5L26 26L18.5 31.5L22 22L29.5 16.5Z" fill="#DC2626" />
    <path d="M29.5 16.5L26 26L22 22L29.5 16.5Z" fill="#EF4444" />
    <path d="M26 26L18.5 31.5L22 22L26 26Z" fill="#3B82F6" />
    <circle cx="24" cy="24" r="2.3" fill="#FFFFFF" />
  </svg>
);

export const HdTipsIcon: React.FC<IconProps> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <path
      d="M24 8C16.8 8 11 13.6 11 20.5C11 25.2 13.6 29.2 17.5 31.3V34.5C17.5 35.9 18.6 37 20 37H28C29.4 37 30.5 35.9 30.5 34.5V31.3C34.4 29.2 37 25.2 37 20.5C37 13.6 31.2 8 24 8Z"
      fill="#FFFFFF"
    />
    <path
      d="M19 14.5C17 16 15.8 18.4 15.8 21"
      stroke="#F59E0B"
      strokeWidth="2.8"
      strokeLinecap="round"
    />
    <rect x="18" y="34" width="12" height="4" rx="2" fill="#92400E" fillOpacity="0.45" />
    <rect x="20" y="39" width="8" height="3" rx="1.5" fill="#78350F" fillOpacity="0.6" />
  </svg>
);

export const HdForumIcon: React.FC<IconProps> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <path
      d="M18 14H37C39.2 14 41 15.8 41 18V29C41 31.2 39.2 33 37 33H33V38L27.5 33H18C15.8 33 14 31.2 14 29V18C14 15.8 15.8 14 18 14Z"
      fill="#A7F3D0"
    />
    <path
      d="M11 10H30C32.2 10 34 11.8 34 14V24C34 26.2 32.2 28 30 28H17L11.5 33V28H11C8.8 28 7 26.2 7 24V14C7 11.8 8.8 10 11 10Z"
      fill="#FFFFFF"
    />
    <circle cx="15" cy="19" r="2" fill="#059669" />
    <circle cx="20.5" cy="19" r="2" fill="#059669" />
    <circle cx="26" cy="19" r="2" fill="#059669" />
  </svg>
);

export const HdFacilityIcon: React.FC<IconProps> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <rect x="9" y="10" width="22" height="29" rx="4" fill="#FFFFFF" />
    <rect x="27" y="17" width="12" height="22" rx="3" fill="#BFDBFE" />
    <rect x="13" y="15" width="5" height="5" rx="1.2" fill="#2563EB" />
    <rect x="22" y="15" width="5" height="5" rx="1.2" fill="#2563EB" />
    <rect x="13" y="23" width="5" height="5" rx="1.2" fill="#60A5FA" />
    <rect x="22" y="23" width="5" height="5" rx="1.2" fill="#60A5FA" />
    <rect x="17.5" y="31" width="5" height="8" rx="1" fill="#1D4ED8" />
    <rect x="31" y="22" width="4" height="4" rx="1" fill="#1D4ED8" />
    <rect x="31" y="29" width="4" height="4" rx="1" fill="#1D4ED8" />
  </svg>
);

export const HdScheduleIcon: React.FC<IconProps> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <rect x="8" y="11" width="32" height="29" rx="6" fill="#FFFFFF" />
    <path
      d="M8 17C8 13.7 10.7 11 14 11H34C37.3 11 40 13.7 40 17V20H8V17Z"
      fill="#F43F5E"
    />
    <rect x="15" y="7" width="4" height="7" rx="2" fill="#E0E7FF" />
    <rect x="29" y="7" width="4" height="7" rx="2" fill="#E0E7FF" />
    <circle cx="24" cy="29" r="7.5" fill="#EEF2FF" />
    <path
      d="M24 25.2V29L26.8 30.8"
      stroke="#4338CA"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const HdGameIcon: React.FC<IconProps> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <path
      d="M15 16H33C38.5 16 42 20.5 41.2 26.5L39.8 33.8C39.2 36.6 36.3 37.8 34.1 36L29.5 32H18.5L13.9 36C11.7 37.8 8.8 36.6 8.2 33.8L6.8 26.5C6 20.5 9.5 16 15 16Z"
      fill="#FFFFFF"
    />
    <path d="M16 21V27M13 24H19" stroke="#6D28D9" strokeWidth="3" strokeLinecap="round" />
    <circle cx="32.5" cy="21.5" r="2" fill="#EF4444" />
    <circle cx="35.5" cy="24.5" r="2" fill="#3B82F6" />
    <circle cx="29.5" cy="24.5" r="2" fill="#FACC15" />
    <circle cx="32.5" cy="27.5" r="2" fill="#10B981" />
  </svg>
);

export const HdBookIcon: React.FC<IconProps> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <path
      d="M8 13C8 11.3 9.3 10 11 10H23V37H11C9.3 37 8 35.7 8 34V13Z"
      fill="#FFFFFF"
    />
    <path
      d="M25 10H37C38.7 10 40 11.3 40 13V34C40 35.7 38.7 37 37 37H25V10Z"
      fill="#FEF3C7"
    />
    <rect x="22.8" y="10" width="2.4" height="27" fill="#D97706" />
    <rect x="12" y="16" width="7.5" height="2.4" rx="1.2" fill="#F59E0B" />
    <rect x="12" y="21" width="7.5" height="2.4" rx="1.2" fill="#FBBF24" />
    <rect x="28.5" y="16" width="7.5" height="2.4" rx="1.2" fill="#F59E0B" />
    <rect x="28.5" y="21" width="7.5" height="2.4" rx="1.2" fill="#FBBF24" />
    <path d="M30 28H35V39L32.5 37L30 39V28Z" fill="#EF4444" />
  </svg>
);

export const HdEnglishIcon: React.FC<IconProps> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <rect x="7" y="10" width="34" height="25" rx="6" fill="#FFFFFF" />
    <path d="M14 35L11 40L21 35H14Z" fill="#FFFFFF" />
    <text
      x="24"
      y="27"
      textAnchor="middle"
      fill="#047857"
      fontSize="13.5"
      fontWeight="900"
      fontFamily="system-ui, -apple-system, sans-serif"
    >
      EN
    </text>
    <circle cx="35" cy="15" r="2.2" fill="#34D399" />
  </svg>
);

export const HdLibraryIcon: React.FC<IconProps> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <rect x="9" y="10" width="9" height="28" rx="2.5" fill="#FFFFFF" />
    <rect x="20" y="14" width="9" height="24" rx="2.5" fill="#DBEAFE" />
    <rect x="31" y="9" width="9" height="29" rx="2.5" fill="#93C5FD" />
    <rect x="11" y="15" width="5" height="2.5" rx="1" fill="#1D4ED8" />
    <rect x="22" y="19" width="5" height="2.5" rx="1" fill="#2563EB" />
    <rect x="33" y="14" width="5" height="2.5" rx="1" fill="#1E40AF" />
    <rect x="7" y="36" width="34" height="3.5" rx="1.7" fill="#FFFFFF" fillOpacity="0.9" />
  </svg>
);

export const HdCertIcon: React.FC<IconProps> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <path d="M18 27L14 40L21 36.5L24 41L24 27H18Z" fill="#EF4444" />
    <path d="M30 27L34 40L27 36.5L24 41V27H30Z" fill="#DC2626" />
    <circle cx="24" cy="19" r="11.5" fill="#FFFFFF" />
    <circle cx="24" cy="19" r="8.5" fill="#FEF3C7" />
    <path
      d="M24 13L25.9 16.9L30.2 17.5L27.1 20.5L27.8 24.8L24 22.8L20.2 24.8L20.9 20.5L17.8 17.5L22.1 16.9L24 13Z"
      fill="#D97706"
    />
  </svg>
);

export const HdChatRoomIcon: React.FC<IconProps> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <rect x="8" y="10" width="32" height="24" rx="7" fill="#FFFFFF" />
    <path d="M16 34L12 40L23 34H16Z" fill="#FFFFFF" />
    <rect x="14" y="17.5" width="20" height="3.2" rx="1.6" fill="#0284C7" />
    <rect x="14" y="24" width="13" height="3.2" rx="1.6" fill="#38BDF8" />
  </svg>
);
