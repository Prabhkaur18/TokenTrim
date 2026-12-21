/** TokenTrim mark: a token (coin) with a slice trimmed off. Inline SVG, so no extra request. */
export function Logo({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
      <path d="M27 32 L48.7 19.5 A25 25 0 1 0 48.7 44.5 Z" fill="#047857" />
      <path d="M32 32 L53.7 19.5 A25 25 0 0 1 53.7 44.5 Z" fill="#34d399" />
      <path d="M10 22.5h19v5h-7v17h-5v-17h-7z" fill="#fff" />
    </svg>
  );
}
