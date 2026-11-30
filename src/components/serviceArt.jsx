/* Line art shared by the home Services cards and the Services page thumbnails. */
export const PATTERNS = [
  <>
    <circle cx="232" cy="64" r="48" />
    <path d="M-10 150C80 118 150 178 310 116" />
    <path d="M62 -10V210" />
    <path d="M62 92H310" />
  </>,
  <>
    <path d="M-10 64Q118 -26 182 92T322 58" />
    <circle cx="88" cy="150" r="32" />
    <rect x="172" y="112" width="112" height="72" rx="2" />
  </>,
  <>
    <circle cx="246" cy="164" r="30" />
    <circle cx="246" cy="164" r="62" />
    <circle cx="246" cy="164" r="96" />
    <path d="M-10 40H310" />
  </>,
  <>
    <path d="M-10 210 112 -10M176 210 310 34" />
    <circle cx="150" cy="92" r="40" />
    <path d="M150 52V-10" />
  </>,
];

export const ICONS = {
  code: (
    <>
      <path d="m8 8-4 4 4 4M16 8l4 4-4 4" />
      <path d="m13.5 6-3 12" />
    </>
  ),
  server: (
    <>
      <rect x="3" y="4" width="18" height="6" rx="1.5" />
      <rect x="3" y="14" width="18" height="6" rx="1.5" />
      <path d="M7 7h.01M7 17h.01" />
    </>
  ),
  cloud: (
    <path d="M7 18h10a4 4 0 0 0 .6-7.96A6 6 0 0 0 6.1 9.2 4.5 4.5 0 0 0 7 18Z" />
  ),
  phone: (
    <path d="M5 4h3.5l1.5 4-2 1.3a10 10 0 0 0 6.7 6.7l1.3-2 4 1.5V19a1.5 1.5 0 0 1-1.6 1.5A16 16 0 0 1 3.5 5.6 1.5 1.5 0 0 1 5 4Z" />
  ),
  shield: (
    <>
      <path d="M12 3 4.5 6v5.5c0 4.5 3.2 8.2 7.5 9.5 4.3-1.3 7.5-5 7.5-9.5V6Z" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
  backup: (
    <>
      <ellipse cx="12" cy="6" rx="7" ry="2.5" />
      <path d="M5 6v6c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V6M5 12v6c0 1.4 3.1 2.5 7 2.5" />
      <path d="m16 16 2 2 3-3" />
    </>
  ),
  ai: (
    <>
      <rect x="7" y="7" width="10" height="10" rx="1.5" />
      <path d="M9.5 3v4M14.5 3v4M9.5 17v4M14.5 17v4M3 9.5h4M3 14.5h4M17 9.5h4M17 14.5h4" />
    </>
  ),
  firewall: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="1.5" />
      <path d="M3 9.7h18M3 14.3h18M9 5v4.7M15 5v4.7M6 9.7v4.6M12 9.7v4.6M18 9.7v4.6M9 14.3V19M15 14.3V19" />
    </>
  ),
};
