export default function ResumeLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading curriculum vitae"
      className="mx-auto max-w-5xl space-y-10 px-4 py-12 sm:px-6"
    >
      {/* CV Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-8">
        <div className="space-y-3">
          <div className="h-4 w-48 animate-pulse rounded-xs bg-surface-solid/60" />
          <div className="h-10 w-80 max-w-full animate-pulse rounded-xs bg-surface-solid/80" />
          <div className="h-5 w-96 max-w-full animate-pulse rounded-xs bg-surface-solid/55" />
        </div>
        <div className="h-9 w-40 animate-pulse rounded-xs border border-line bg-surface-solid/75" />
      </div>

      {/* Experience Timeline */}
      <div className="space-y-4">
        <div className="h-6 w-40 animate-pulse rounded-xs bg-surface-solid/70" />
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="h-32 animate-pulse rounded-sm border border-line bg-surface-solid/50"
          />
        ))}
      </div>

      {/* Skill Tracks & Certificates Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-36 animate-pulse rounded-sm border border-line bg-surface-solid/50"
          />
        ))}
      </div>
    </div>
  );
}
