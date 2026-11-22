import React from 'react';

interface BrandLogoProps {
  inverted?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ inverted = false }) => {
  const strokeMain = inverted ? '#ffffff' : '#145a32';
  const strokeSoft = inverted ? 'rgba(255,255,255,0.45)' : '#79ab8d';

  return (
    <span className="brand-link" aria-label="Human Health Labs">
      <svg
        width="38"
        height="38"
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <circle cx="20" cy="20" r="18" stroke={strokeMain} strokeWidth="1.5" />
        <polygon
          points="20,4 33.85,12 33.85,28 20,36 6.15,28 6.15,12"
          stroke={strokeSoft}
          strokeWidth="1.1"
          fill="none"
        />
        <polygon
          points="20,6 31.5,26.5 8.5,26.5"
          stroke={strokeSoft}
          strokeWidth="1"
          fill="none"
        />
        <polygon
          points="20,34 31.5,13.5 8.5,13.5"
          stroke={strokeSoft}
          strokeWidth="1"
          fill="none"
        />
        <path
          d="M20 11.5V28.5M15.5 16.5C15.5 14.5 24.5 14.5 24.5 16.5C24.5 18.5 15.5 19.5 15.5 21.5C15.5 23.5 24.5 23.5 24.5 25.5"
          stroke={strokeMain}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <circle cx="20" cy="11.5" r="1.6" fill={strokeMain} />
      </svg>
      <span className="brand-wordmark">
        <span
          className="brand-wordmark-top"
          style={inverted ? { color: '#ffffff' } : undefined}
        >
          HUMAN
        </span>
        <span
          className="brand-wordmark-bottom"
          style={inverted ? { color: '#a9dfbe' } : undefined}
        >
          HEALTH LABS
        </span>
      </span>
    </span>
  );
};
