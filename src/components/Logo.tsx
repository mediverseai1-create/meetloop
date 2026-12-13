export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className={`flex items-center gap-2 font-head text-[21px] font-bold uppercase tracking-tight ${light ? "text-white" : "text-ink"}`}>
      <svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true" fill="none" stroke="#e34626" strokeWidth="3.4" strokeLinecap="round">
        <path d="M13 11a7 7 0 1 0 0 10c3-3 3-7 6-10a7 7 0 1 1 0 10c-3-3-3-7-6-10Z" />
      </svg>
      MeetLoop
    </span>
  );
}
