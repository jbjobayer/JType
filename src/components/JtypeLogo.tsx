interface JtypeLogoProps {
  className?: string;
}

/**
 * Custom geometric Jtype brand mark — clean keycap frame enclosing a minimalist J glyph.
 */
export function JtypeLogo({ className = '' }: JtypeLogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width="26"
        height="26"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="1.5"
          y="1.5"
          width="25"
          height="25"
          rx="6.5"
          fill="#181B1F"
          stroke="#2E343D"
          strokeWidth="1.5"
        />
        <rect x="4" y="4" width="20" height="17.5" rx="4" fill="#20242A" />
        <path
          d="M16.5 8.5V15.3C16.5 17.2 15.1 18.5 13.1 18.5C11.8 18.5 10.8 17.9 10.3 17"
          stroke="#E5A93C"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        <circle cx="16.5" cy="6.6" r="0" fill="#E5A93C" />
        <rect x="19.2" y="13.8" width="2" height="4.4" rx="1" fill="#E8EAED" />
      </svg>
      <span className="text-[1.125rem] font-semibold tracking-tight text-[#E8EAED] whitespace-nowrap">
        Jtype
      </span>
    </span>
  );
}
