import type { ReactNode } from 'react';
import type { IconName } from '@/config/content';

const paths: Record<IconName, ReactNode> = {
  oil: (
    <>
      <path d="M24 6c6 8 11 14 11 20a11 11 0 0 1-22 0c0-6 5-12 11-20z" />
      <path d="M19 28a5 5 0 0 0 5 5" />
    </>
  ),
  check: (
    <>
      <rect x="9" y="7" width="30" height="34" rx="4" />
      <path d="M17 7v-2h14v2" />
      <path d="M16 24l5 5 11-11" />
    </>
  ),
  brake: (
    <>
      <circle cx="24" cy="24" r="16" />
      <circle cx="24" cy="24" r="5" />
      <path d="M33 11a17 17 0 0 1 6 9h-9z" />
    </>
  ),
  suspension: (
    <>
      <path d="M24 4v6M24 38v6" />
      <path d="M16 10h16M16 38h16" />
      <path d="M18 14l12 3-12 3 12 3-12 3 12 3-12 3 12 3" />
    </>
  ),
  injection: (
    <>
      <path d="M20 4h8v8h-8z" />
      <path d="M18 12h12v16l-6 8-6-8z" />
      <path d="M24 36v4M18 42l2-3M30 42l-2-3" />
    </>
  ),
  scanner: (
    <>
      <rect x="6" y="10" width="36" height="24" rx="3" />
      <path d="M12 26l6-8 5 5 5-9 8 12" />
      <path d="M18 40h12M24 34v6" />
    </>
  ),
  cooling: (
    <>
      <path d="M24 6v36M8 15l32 18M8 33l32-18" />
      <path d="M20 8l4 4 4-4M20 40l4-4 4 4" />
    </>
  ),
  oilcan: (
    <>
      <path d="M6 22h8l4-4h12l10-4v6l-8 6v8H10a4 4 0 0 1-4-4z" />
      <path d="M18 18v-4h6" />
      <path d="M42 26c1.5 2.4 2.5 4 2.5 5.2a2.5 2.5 0 0 1-5 0c0-1.2 1-2.8 2.5-5.2z" />
    </>
  ),
  clipboard: (
    <>
      <rect x="10" y="8" width="28" height="34" rx="3" />
      <path d="M18 8V5h12v3" />
      <path d="M16 18l2 2 4-4M16 27l2 2 4-4M16 36l2 2 4-4M26 19h6M26 28h6M26 37h6" />
    </>
  ),
  filter: (
    <>
      <ellipse cx="24" cy="10" rx="13" ry="4" />
      <path d="M11 10v28c0 2.2 5.8 4 13 4s13-1.8 13-4V10" />
      <path d="M16 15v24M21 16v25M27 16v25M32 15v24" />
    </>
  ),
  engine: (
    <>
      <path d="M8 20h4v-4h8v-4h10v4h6l4 4h4v14h-4l-4 4H18l-6-6H8z" />
      <path d="M4 22v10M18 12h12" />
    </>
  ),
  tools: (
    <>
      <path d="M30 6a8 8 0 0 0-7 11L7 33a3 3 0 0 0 4 4l16-16a8 8 0 0 0 11-7l-5 5-4-4 5-5a8 8 0 0 0-4-4z" />
      <path d="M8 8l10 10M8 8l-2 4 4 2M28 30l10 10a3 3 0 0 1-4 4L24 34" />
    </>
  ),
  battery: (
    <>
      <rect x="6" y="14" width="36" height="24" rx="3" />
      <path d="M12 14v-4h6v4M30 14v-4h6v4" />
      <path d="M14 26h6M17 23v6M28 26h6" />
    </>
  ),
};

export function Icon({ name }: { name: IconName }) {
  return (
    <svg className="icon" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}
