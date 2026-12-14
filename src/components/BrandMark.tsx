import React from 'react';

interface BrandMarkProps {
  size?: number;
  className?: string;
}

export const BrandMark: React.FC<BrandMarkProps> = ({
  size = 34,
  className = '',
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        width="40"
        height="40"
        rx="11"
        className="fill-[#0F2942] dark:fill-[#1B2A3B]"
      />
      <rect
        x="0.75"
        y="0.75"
        width="38.5"
        height="38.5"
        rx="10.25"
        className="stroke-[#F59E0B]/40 dark:stroke-[#F59E0B]/45"
        strokeWidth="1.5"
      />
      {/* IDS Lab upward golden trajectory + arrowhead */}
      <path
        d="M8.5 26.5C14.5 23.5 21 24.5 29.5 14"
        className="stroke-[#F59E0B]"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M24.2 13.5L30.2 13.2L29.6 19.2"
        className="stroke-[#FDE68A]"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text
        x="11"
        y="17.5"
        fontFamily='"Plus Jakarta Sans", sans-serif'
        fontSize="8.5"
        fontWeight="800"
        letterSpacing="0.04em"
        className="fill-white"
      >
        IDS
      </text>
    </svg>
  );
};
