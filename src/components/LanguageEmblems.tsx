import React from 'react';
import { LanguageId } from '../engine/types';

export const LanguageEmblem: React.FC<{
  language: LanguageId;
  className?: string;
}> = ({ language, className = 'h-10 w-10' }) => {
  if (language === 'java') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-label="Java emblem">
        <defs>
          <linearGradient id="javaCupGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F89820" />
            <stop offset="100%" stopColor="#C74B18" />
          </linearGradient>
        </defs>
        <rect x="4" y="4" width="56" height="56" rx="14" fill="#131915" stroke="#364236" strokeWidth="1.5" />
        {/* Rising steam */}
        <path
          d="M27 13 C23 18, 31 20, 27 25"
          fill="none"
          stroke="#E5A93C"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M36 11 C32 16, 40 19, 36 24"
          fill="none"
          stroke="#F89820"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        {/* Cup body & handle */}
        <path
          d="M19 28 H41 V38 C41 44 36 47 30 47 C24 47 19 44 19 38 Z"
          fill="url(#javaCupGrad)"
        />
        <path
          d="M41 30 H45 C47.5 30 49 32 49 34.5 C49 37 47.5 39 45 39 H41"
          fill="none"
          stroke="#E5A93C"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        {/* Saucer ellipse */}
        <ellipse cx="31" cy="51" rx="15" ry="3" fill="#5382A1" opacity="0.92" />
      </svg>
    );
  }

  if (language === 'javascript') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-label="JavaScript emblem">
        <rect x="6" y="6" width="52" height="52" rx="10" fill="#F7DF1E" />
        <text
          x="52"
          y="50"
          textAnchor="end"
          fill="#111111"
          fontFamily="Inter, sans-serif"
          fontWeight="700"
          fontSize="26"
          letterSpacing="-1"
        >
          JS
        </text>
      </svg>
    );
  }

  if (language === 'python') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-label="Python emblem">
        <rect x="4" y="4" width="56" height="56" rx="14" fill="#121815" stroke="#2D3B31" strokeWidth="1.5" />
        {/* Top Blue Serpent */}
        <path
          d="M31.5 12 C23 12 23.5 16 23.5 16 L23.5 21 H32 V23 H19.5 C19.5 23 13 22.2 13 31.5 C13 40.8 18.6 40.5 18.6 40.5 H22 V35.8 C22 35.8 21.8 30.2 27.6 30.2 H36.4 C36.4 30.2 41 30.3 41 25.6 V17.2 C41 17.2 41.7 12 31.5 12 Z"
          fill="#3776AB"
        />
        <circle cx="27" cy="17.2" r="2" fill="#EAE4D3" />
        {/* Bottom Yellow Serpent */}
        <path
          d="M32.5 52 C41 52 40.5 48 40.5 48 L40.5 43 H32 V41 H44.5 C44.5 41 51 41.8 51 32.5 C51 23.2 45.4 23.5 45.4 23.5 H42 V28.2 C42 28.2 42.2 33.8 36.4 33.8 H27.6 C27.6 33.8 23 33.7 23 38.4 V46.8 C23 46.8 22.3 52 32.5 52 Z"
          fill="#FFD43B"
        />
        <circle cx="37" cy="46.8" r="2" fill="#121815" />
      </svg>
    );
  }

  if (language === 'html') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-label="HTML5 shield emblem">
        <polygon points="10,8 54,8 50,48 32,56 14,48" fill="#E34F26" />
        <polygon points="32,12 50,12 46.8,45.5 32,51.8" fill="#EF652A" />
        <path
          d="M21 19 H43 L42 25 H27 L27.6 31 H41.5 L40 43 L32 46 L24 43 L23.5 37 H29 L29.4 40 L32 41 L34.6 40 L35.2 35 H22.5 Z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 64 64" className={className} aria-label="CSS3 shield emblem">
      <polygon points="10,8 54,8 50,48 32,56 14,48" fill="#1572B6" />
      <polygon points="32,12 50,12 46.8,45.5 32,51.8" fill="#33A9DC" />
      <path
        d="M20.5 19 H43.5 L42.5 25 H27 L27.5 29 H42 L40.5 43 L32 46 L23.5 43 L23 37 H28.5 L29 40 L32 41 L35 40 L35.6 34 H22.5 L22 29 H36.2 L36.6 25 H21 Z"
        fill="#FFFFFF"
      />
    </svg>
  );
};

export const TrophyArtwork: React.FC<{
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary';
  unlocked: boolean;
  className?: string;
}> = ({ rarity, unlocked, className = 'h-14 w-14' }) => {
  const accent =
    !unlocked
      ? '#4E5B4F'
      : rarity === 'Legendary'
      ? '#9FE870'
      : rarity === 'Epic'
      ? '#E5A93C'
      : rarity === 'Rare'
      ? '#D47B3E'
      : '#B7C7B5';

  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <circle
        cx="32"
        cy="32"
        r="28"
        fill="#141A15"
        stroke={accent}
        strokeWidth={unlocked ? '2' : '1.2'}
        strokeOpacity={unlocked ? 0.85 : 0.4}
      />
      {unlocked && (
        <circle
          cx="32"
          cy="32"
          r="22"
          fill="none"
          stroke={accent}
          strokeWidth="1"
          strokeDasharray="3 3"
          opacity="0.5"
        />
      )}
      <path
        d="M22 18 H42 V28 C42 35 37.5 40 32 40 C26.5 40 22 35 22 28 Z"
        fill={unlocked ? accent : '#2C362D'}
        fillOpacity={unlocked ? 0.25 : 0.6}
        stroke={accent}
        strokeWidth="2"
      />
      <path
        d="M22 21 H17 C17 28 19 31 22.5 31.5 M42 21 H47 C47 28 45 31 41.5 31.5"
        fill="none"
        stroke={accent}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path d="M32 40 V47 M24 47 H40" stroke={accent} strokeWidth="2.5" strokeLinecap="round" />
      <polygon
        points="32,23 34,27 38,27.5 35,30.2 35.8,34 32,32 28.2,34 29,30.2 26,27.5 30,27"
        fill={accent}
      />
    </svg>
  );
};
