import React from 'react';

const SIZE_MAP = {
  xs: { icon: 28, text: '1rem', sub: '0.625rem', gap: '0.5rem' },
  sm: { icon: 34, text: '1.1rem', sub: '0.68rem', gap: '0.6rem' },
  md: { icon: 40, text: '1.25rem', sub: '0.72rem', gap: '0.75rem' },
  lg: { icon: 48, text: '1.5rem', sub: '0.82rem', gap: '0.85rem' },
  xl: { icon: 56, text: '1.75rem', sub: '0.9rem', gap: '1rem' },
};

/**
 * Reusable UEI Brand Logo component.
 *
 * @param {object} props
 * @param {'full'|'icon'|'white'} [props.variant='full'] - Logo presentation variant.
 * @param {'xs'|'sm'|'md'|'lg'|'xl'|number} [props.size='md'] - Preset size key or custom icon px height.
 * @param {boolean} [props.showSubtitle=true] - Whether to show "Unified Education Interface" subtitle in full/white modes.
 * @param {string} [props.subtitle] - Optional custom subtitle override (e.g., "Admin Workspace").
 * @param {string} [props.className] - Additional CSS class names.
 */
const BrandLogo = ({
  variant = 'full',
  size = 'md',
  showSubtitle = true,
  subtitle = 'Unified Education Interface',
  className = '',
}) => {
  const preset = typeof size === 'number'
    ? { icon: size, text: `${Math.round(size * 0.5)}px`, sub: `${Math.round(size * 0.28)}px`, gap: `${Math.round(size * 0.28)}px` }
    : (SIZE_MAP[size] || SIZE_MAP.md);

  const isWhite = variant === 'white';
  const iconSrc = '/assets/logo/uei-logo-icon.svg';

  const iconElement = isWhite ? (
    <svg
      width={preset.icon}
      height={preset.icon}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      style={{ flexShrink: 0, display: 'block' }}
    >
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="16"
        fill="#FFFFFF"
        fillOpacity="0.14"
        stroke="#FFFFFF"
        strokeOpacity="0.3"
        strokeWidth="1.5"
      />
      <path d="M18 22L24 16M46 22L40 16M32 10V15" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" opacity="0.65" />
      <circle cx="17" cy="23" r="1.75" fill="#FFFFFF" opacity="0.85" />
      <circle cx="47" cy="23" r="1.75" fill="#FFFFFF" opacity="0.85" />
      <circle cx="32" cy="9.5" r="1.75" fill="#FFFFFF" />
      <path d="M32 14L49 21.5L32 29L15 21.5L32 14Z" fill="#FFFFFF" />
      <path d="M22.5 25.5V31.5C22.5 33.4 26.8 35.5 32 35.5C37.2 35.5 41.5 33.4 41.5 31.5V25.5L32 29.7L22.5 25.5Z" fill="#FFFFFF" fillOpacity="0.82" />
      <path d="M46.5 22.8V31.5" stroke="#FFFFFF" strokeWidth="1.75" strokeLinecap="round" opacity="0.85" />
      <circle cx="46.5" cy="32.8" r="1.6" fill="#FFFFFF" />
      <path d="M14 37.5C14 36.4 14.9 35.6 16 35.8C21.2 36.6 26.8 38.4 31.2 41.2V51.2C26.5 48.5 20.9 47.1 15.6 46.8C14.7 46.7 14 46 14 45.1V37.5Z" fill="#FFFFFF" />
      <path d="M50 37.5C50 36.4 49.1 35.6 48 35.8C42.8 36.6 37.2 38.4 32.8 41.2V51.2C37.5 48.5 43.1 47.1 48.4 46.8C49.3 46.7 50 46 50 45.1V37.5Z" fill="#FFFFFF" fillOpacity="0.82" />
      <line x1="32" y1="41" x2="32" y2="51.5" stroke="#5B21B6" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="32" cy="41.2" r="2" fill="#FFFFFF" />
    </svg>
  ) : (
    <img
      src={iconSrc}
      alt="UEI Logo"
      width={preset.icon}
      height={preset.icon}
      style={{ flexShrink: 0, display: 'block', borderRadius: '10px' }}
    />
  );

  if (variant === 'icon') {
    return (
      <span
        className={`uei-brand-logo uei-brand-logo--icon ${className}`.trim()}
        style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
      >
        {iconElement}
      </span>
    );
  }

  return (
    <span
      className={`uei-brand-logo uei-brand-logo--${variant} ${className}`.trim()}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: preset.gap,
        textDecoration: 'none',
        userSelect: 'none',
      }}
    >
      {iconElement}
      <span style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15 }}>
        <span
          style={{
            fontSize: preset.text,
            fontWeight: 800,
            letterSpacing: '-0.025em',
            color: isWhite ? '#FFFFFF' : 'var(--color-text, #1E1B2E)',
          }}
        >
          UEI
        </span>
        {showSubtitle && (
          <span
            style={{
              fontSize: preset.sub,
              fontWeight: 600,
              letterSpacing: '0.015em',
              color: isWhite ? '#EDE9FE' : 'var(--primary-700, #6D28D9)',
              marginTop: '2px',
              whiteSpace: 'nowrap',
            }}
          >
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );
};

export default BrandLogo;
