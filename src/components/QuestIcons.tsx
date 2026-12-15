import type { QuestId } from '../types.ts';

interface QuestIconProps {
  questId: QuestId;
  className?: string;
}

export function QuestIcon({ questId, className = 'w-10 h-10' }: QuestIconProps) {
  switch (questId) {
    case 'logic-explorers':
      return (
        <svg
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          <rect
            x="4"
            y="4"
            width="40"
            height="40"
            rx="10"
            stroke="var(--ktm-gold)"
            strokeWidth="2.5"
          />
          <circle cx="15" cy="16" r="4" stroke="currentColor" strokeWidth="2.5" />
          <circle cx="33" cy="16" r="4" stroke="currentColor" strokeWidth="2.5" />
          <circle cx="24" cy="33" r="4" fill="var(--ktm-gold)" stroke="currentColor" strokeWidth="2" />
          <path
            d="M19 16H29M17.5 19.5L22 29.5M30.5 19.5L26 29.5"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'code-breakers':
      return (
        <svg
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          <rect
            x="4"
            y="4"
            width="40"
            height="40"
            rx="10"
            stroke="var(--ktm-gold)"
            strokeWidth="2.5"
          />
          <path
            d="M18 16L11 24L18 32"
            stroke="currentColor"
            strokeWidth="2.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M30 16L37 24L30 32"
            stroke="currentColor"
            strokeWidth="2.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M26 14L22 34"
            stroke="var(--ktm-gold)"
            strokeWidth="2.75"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'digital-citizenship-junior':
      return (
        <svg
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          <path
            d="M24 5L39 11V23C39 32.5 32.6 40 24 43C15.4 40 9 32.5 9 23V11L24 5Z"
            stroke="var(--ktm-gold)"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path
            d="M24 15L26.6 20.3L32.5 21.1L28.2 25.2L29.2 31L24 28.2L18.8 31L19.8 25.2L15.5 21.1L21.4 20.3L24 15Z"
            fill="var(--ktm-gold)"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'digital-citizenship-senior':
      return (
        <svg
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          <path
            d="M24 5L39 11V23C39 32.5 32.6 40 24 43C15.4 40 9 32.5 9 23V11L24 5Z"
            stroke="var(--ktm-gold)"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <circle cx="22.5" cy="22.5" r="6.5" stroke="currentColor" strokeWidth="2.5" />
          <path
            d="M27.5 27.5L32.5 32.5"
            stroke="var(--ktm-gold)"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      );
  }
}

interface QuestBadgeProps {
  questId: QuestId;
  earned: boolean;
  size?: 'sm' | 'lg';
}

export function QuestBadge({ questId, earned, size = 'sm' }: QuestBadgeProps) {
  const dimensions = size === 'lg' ? 'w-24 h-24' : 'w-11 h-11';
  const strokeColor = earned ? 'var(--ktm-gold)' : 'var(--ktm-border-control)';

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`${dimensions} shrink-0 ${earned ? 'opacity-100' : 'opacity-55'}`}
    >
      <polygon
        points="32,4 56,16 56,44 32,60 8,44 8,16"
        stroke={strokeColor}
        strokeWidth="3"
        fill={earned ? 'var(--ktm-surface)' : 'none'}
        strokeLinejoin="round"
      />
      <circle
        cx="32"
        cy="31"
        r="16"
        stroke={earned ? 'currentColor' : strokeColor}
        strokeWidth="2"
        strokeDasharray={earned ? undefined : '4 3'}
      />
      {questId === 'logic-explorers' && (
        <path
          d="M25 31L30 36L40 25"
          stroke={earned ? 'var(--ktm-gold)' : strokeColor}
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {questId === 'code-breakers' && (
        <>
          <path
            d="M27 25L21 31L27 37"
            stroke={earned ? 'var(--ktm-gold)' : strokeColor}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M37 25L43 31L37 37"
            stroke={earned ? 'var(--ktm-gold)' : strokeColor}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}
      {questId === 'digital-citizenship-junior' && (
        <path
          d="M32 21L35 27.2L41.8 28.2L36.9 33L38.1 39.8L32 36.6L25.9 39.8L27.1 33L22.2 28.2L29 27.2L32 21Z"
          fill={earned ? 'var(--ktm-gold)' : 'none'}
          stroke={earned ? 'currentColor' : strokeColor}
          strokeWidth="2"
          strokeLinejoin="round"
        />
      )}
      {questId === 'digital-citizenship-senior' && (
        <>
          <circle
            cx="30"
            cy="29"
            r="6"
            stroke={earned ? 'var(--ktm-gold)' : strokeColor}
            strokeWidth="2.8"
          />
          <path
            d="M34.5 33.5L40 39"
            stroke={earned ? 'currentColor' : strokeColor}
            strokeWidth="3"
            strokeLinecap="round"
          />
        </>
      )}
    </svg>
  );
}

interface StarRatingProps {
  stars: number;
  maxStars?: number;
  size?: 'sm' | 'md';
  label?: string;
}

export function StarRating({ stars, maxStars = 3, size = 'sm', label }: StarRatingProps) {
  const starSize = size === 'md' ? 'w-6 h-6' : 'w-5 h-5';
  const ariaLabel = label ?? `${stars} out of ${maxStars} stars`;

  return (
    <span className="inline-flex items-center gap-1" role="img" aria-label={ariaLabel}>
      {Array.from({ length: maxStars }, (_, i) => {
        const filled = i < stars;
        return (
          <svg
            key={i}
            viewBox="0 0 24 24"
            aria-hidden="true"
            className={starSize}
          >
            <path
              d="M12 2.5L14.9 8.4L21.4 9.3L16.7 13.9L17.8 20.4L12 17.3L6.2 20.4L7.3 13.9L2.6 9.3L9.1 8.4L12 2.5Z"
              fill={filled ? 'var(--ktm-gold)' : 'none'}
              stroke={filled ? 'currentColor' : 'var(--ktm-border-control)'}
              strokeWidth="1.75"
              strokeLinejoin="round"
            />
          </svg>
        );
      })}
    </span>
  );
}
