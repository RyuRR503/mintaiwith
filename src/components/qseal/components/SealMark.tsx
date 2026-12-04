export function SealMark({ size = 42 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path d="M24 3 41 13v22L24 45 7 35V13L24 3Z" stroke="currentColor" strokeWidth="1.5" />
      <path d="M24 10 34.5 16v13L24 35l-10.5-6V16L24 10Z" stroke="currentColor" strokeWidth="5" />
      <path d="m29 29 7 7" stroke="currentColor" strokeWidth="3" />
      <path d="M24 3v7M41 13l-6.5 3M7 13l6.5 3" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="24" cy="22.5" r="2.5" fill="currentColor" />
    </svg>
  );
}
