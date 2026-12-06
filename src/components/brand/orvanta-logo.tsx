import React from "react";

interface LogoProps {
  className?: string;
  showWordmark?: boolean;
  size?: number;
}

/**
 * Orvanta brand logo: gradient ring (O) + crimson "RVANTA" wordmark with sparkle in A.
 */
export function OrvantaLogo({
  className = "",
  showWordmark = true,
  size = 36,
}: LogoProps) {
  const gradientId = React.useId();

  return (
    <span className={`inline-flex items-center gap-2 select-none ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient
            id={gradientId}
            x1="4"
            y1="6"
            x2="36"
            y2="34"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#FF0A7B" />
            <stop offset="52%" stopColor="#FF6B4A" />
            <stop offset="100%" stopColor="#FFB89A" />
          </linearGradient>
        </defs>
        <circle
          cx="20"
          cy="20"
          r="14.5"
          stroke={`url(#${gradientId})`}
          strokeWidth="5.5"
        />
      </svg>

      {showWordmark && (
        <span className="inline-flex items-center font-display text-xl font-extrabold tracking-tight text-[#C2004F]">
          <span>RV</span>
          <span className="relative inline-flex items-center justify-center">
            <span>A</span>
            <OrvantaSparkle
              className="absolute -top-0.5 left-1/2 -translate-x-1/2 text-[#FF0A7B]"
              size={8}
            />
          </span>
          <span>NTA</span>
        </span>
      )}
    </span>
  );
}

/**
 * 4-point Orvanta sparkle motif for dividers, badges, and loading states.
 */
export function OrvantaSparkle({
  size = 16,
  className = "text-[#FF0A7B]",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
    </svg>
  );
}
