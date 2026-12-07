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
        className="fill-[#C81E1E] dark:fill-[#2A2324]"
      />
      <rect
        x="0.75"
        y="0.75"
        width="38.5"
        height="38.5"
        rx="10.25"
        className="stroke-transparent dark:stroke-[#EF5350]/35"
        strokeWidth="1.5"
      />
      {/* Stylized upward chevron + evolution nodes in Gold & White */}
      <path
        d="M11 26.5L19.8 12.5L28.6 26.5"
        className="stroke-white dark:stroke-[#F3F4F6]"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15.4 26.5L19.8 19.6L24.2 26.5"
        className="stroke-[#F5C451] dark:stroke-[#E5B94C]"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx="19.8"
        cy="12.5"
        r="2.2"
        className="fill-[#F5C451] dark:fill-[#E5B94C]"
      />
    </svg>
  );
};
