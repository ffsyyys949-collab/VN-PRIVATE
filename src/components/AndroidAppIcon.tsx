import { AppItem } from '../types/vault';

interface AndroidAppIconProps {
  app: AppItem;
  size?: number;
  className?: string;
}

export function AndroidAppIcon({ app, size = 56, className = '' }: AndroidAppIconProps) {
  const iconSize = Math.round(size * 0.56);

  const renderGlyph = () => {
    switch (app.iconKey) {
      case 'tiktok':
        return (
          <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none">
            <path
              d="M14.5 3.5V14.2a3.3 3.3 0 1 1-2.5-3.2V8.2a6.1 6.1 0 1 0 5.3 6V8.6c1.2.9 2.7 1.4 4.2 1.4V7.2a4.3 4.3 0 0 1-4.2-3.7h-2.8Z"
              fill="#25f4ee"
              transform="translate(-0.7, -0.5)"
            />
            <path
              d="M14.5 3.5V14.2a3.3 3.3 0 1 1-2.5-3.2V8.2a6.1 6.1 0 1 0 5.3 6V8.6c1.2.9 2.7 1.4 4.2 1.4V7.2a4.3 4.3 0 0 1-4.2-3.7h-2.8Z"
              fill="#fe2c55"
              transform="translate(0.7, 0.5)"
            />
            <path
              d="M14.5 3.5V14.2a3.3 3.3 0 1 1-2.5-3.2V8.2a6.1 6.1 0 1 0 5.3 6V8.6c1.2.9 2.7 1.4 4.2 1.4V7.2a4.3 4.3 0 0 1-4.2-3.7h-2.8Z"
              fill="#ffffff"
            />
          </svg>
        );
      case 'whatsapp':
        return (
          <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none">
            <path
              d="M12 3.5a8.4 8.4 0 0 0-7.2 12.7L3.6 20.4l4.4-1.1A8.4 8.4 0 1 0 12 3.5Z"
              stroke="#ffffff"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M9.4 8.8c.2-.4.6-.5 1-.2l.9 1.2c.2.3.1.8-.2 1l-.4.4c.7 1.2 1.6 2.1 2.8 2.8l.4-.4c.3-.3.7-.4 1-.2l1.2.9c.3.3.3.8-.1 1-.8.7-1.9.9-2.9.5-2.6-.9-4.7-3-5.6-5.6-.4-1-.2-2 .5-2.8l.1-.1Z"
              fill="#ffffff"
            />
          </svg>
        );
      case 'instagram':
        return (
          <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none">
            <rect x="4" y="4" width="16" height="16" rx="5" stroke="#ffffff" strokeWidth="2.2" />
            <circle cx="12" cy="12" r="3.8" stroke="#ffffff" strokeWidth="2.2" />
            <circle cx="16.8" cy="7.2" r="1.2" fill="#ffffff" />
          </svg>
        );
      case 'telegram':
        return (
          <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none">
            <path
              d="M20.2 4.6 3.5 11.2c-.9.4-.9 1.7 0 2l4.4 1.4 1.7 4.7c.3.8 1.3.9 1.8.3l2.4-2.8 4.4 3.2c.7.5 1.7.1 1.9-.7l2.2-13.2c.2-.9-.7-1.8-1.6-1.5Z"
              fill="#ffffff"
            />
            <path d="M8.5 14.3 17.2 7.8l-6.6 7.5" stroke="#0284c7" strokeWidth="1.2" strokeLinecap="round" />
          </svg>
        );
      case 'facebook':
        return (
          <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none">
            <path
              d="M14 8.5h2.2V5.3H13.6c-2.6 0-4.1 1.6-4.1 4.1v2.1H7v3.2h2.5V20h3.4v-5.3h2.6l.5-3.2h-3.1V9.7c0-.7.3-1.2 1.1-1.2Z"
              fill="#ffffff"
            />
          </svg>
        );
      case 'x':
        return (
          <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none">
            <path
              d="M5 4.5h3.2l4.2 5.7 4.8-5.7H19l-5.9 7 6.3 8H16l-4.5-6-5.2 6H4.6l6.2-7.3L5 4.5Z"
              fill="#ffffff"
            />
          </svg>
        );
      case 'discord':
        return (
          <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none">
            <path
              d="M7.5 7.2c1.4-.6 2.9-.9 4.5-.9s3.1.3 4.5.9l1.8 7.8a8.8 8.8 0 0 1-3.5 2.1l-.8-1.4c-.6.1-1.3.2-2 .2s-1.4-.1-2-.2l-.8 1.4a8.8 8.8 0 0 1-3.5-2.1l1.8-7.8Z"
              fill="#ffffff"
            />
            <circle cx="9.6" cy="12.4" r="1.4" fill="#4f46e5" />
            <circle cx="14.4" cy="12.4" r="1.4" fill="#4f46e5" />
          </svg>
        );
      case 'youtube':
        return (
          <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none">
            <rect x="3" y="6.2" width="18" height="11.6" rx="4" fill="#ffffff" />
            <path d="M10.2 9.4 15.2 12l-5 2.6V9.4Z" fill="#dc2626" />
          </svg>
        );
      case 'spotify':
        return (
          <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none">
            <path d="M6.5 9.2c4-1.2 8.2-.9 11.4.8" stroke="#ffffff" strokeWidth="2.1" strokeLinecap="round" />
            <path d="M7.5 12.6c3.2-.9 6.6-.7 9.2.6" stroke="#ffffff" strokeWidth="1.9" strokeLinecap="round" />
            <path d="M8.5 15.8c2.4-.6 4.9-.5 6.9.4" stroke="#ffffff" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
        );
      case 'netflix':
        return (
          <span
            className="font-extrabold tracking-tight"
            style={{ fontSize: Math.round(size * 0.46), color: '#ef4444' }}
          >
            N
          </span>
        );
      case 'snapchat':
        return (
          <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none">
            <path
              d="M12 4.5c2.5 0 4.3 1.9 4.3 4.6v1.6l1.3.5c.3.1.3.5 0 .7l-1 .5c.5 1.8 1.5 2.9 2.7 3.3.2.1.2.4 0 .6-.8.4-1.8.6-2.4.8l-.4 1c-.9-.2-1.8-.3-2.6 0-.6.3-1.2.7-1.9.7s-1.3-.4-1.9-.7c-.8-.3-1.7-.2-2.6 0l-.4-1c-.6-.2-1.6-.4-2.4-.8-.2-.2-.2-.5 0-.6 1.2-.4 2.2-1.5 2.7-3.3l-1-.5c-.3-.2-.3-.6 0-.7l1.3-.5V9.1C7.7 6.4 9.5 4.5 12 4.5Z"
              fill="#ffffff"
              stroke="#111827"
              strokeWidth="1.3"
            />
          </svg>
        );
      case 'dana':
        return (
          <span className="font-extrabold tracking-tight text-white" style={{ fontSize: Math.round(size * 0.25) }}>
            DANA
          </span>
        );
      case 'gojek':
        return (
          <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="7" stroke="#ffffff" strokeWidth="3.2" strokeDasharray="34 10" transform="rotate(-110 12 12)" />
            <circle cx="12" cy="12" r="2.2" fill="#ffffff" />
          </svg>
        );
      case 'shopee':
        return (
          <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none">
            <path d="M9 8V7a3 3 0 0 1 6 0v1" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
            <rect x="5" y="8" width="14" height="12" rx="2.5" fill="rgba(255,255,255,0.2)" stroke="#ffffff" strokeWidth="1.8" />
            <text x="12" y="17.2" textAnchor="middle" fill="#ffffff" fontSize="9.5" fontWeight="800">
              S
            </text>
          </svg>
        );
      case 'tokopedia':
        return (
          <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none">
            <path d="M8.5 8a3.5 3.5 0 0 1 7 0" stroke="#ffffff" strokeWidth="1.8" />
            <rect x="5" y="8" width="14" height="11.5" rx="3" fill="#ffffff" />
            <circle cx="9.6" cy="13.2" r="1.8" fill="#16a34a" />
            <circle cx="14.4" cy="13.2" r="1.8" fill="#16a34a" />
            <circle cx="9.6" cy="13.2" r="0.8" fill="#111827" />
            <circle cx="14.4" cy="13.2" r="0.8" fill="#111827" />
          </svg>
        );
      case 'mlbb':
        return (
          <span className="font-extrabold tracking-tight text-amber-200" style={{ fontSize: Math.round(size * 0.29) }}>
            ML
          </span>
        );
      default:
        return (
          <span className="font-bold text-white" style={{ fontSize: Math.round(size * 0.36) }}>
            {app.name.slice(0, 2).toUpperCase()}
          </span>
        );
    }
  };

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden border border-white/40 shadow-[0_8px_18px_rgba(3,31,76,0.32)] ${className}`}
      style={{
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.28),
        background: app.brandBg,
      }}
    >
      {renderGlyph()}
      {/* Subtle glossy Android glass sheen */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-1/2"
        style={{
          background: 'linear-gradient(180deg, rgba(255,255,255,0.28) 0%, transparent 100%)',
        }}
      />
    </div>
  );
}
