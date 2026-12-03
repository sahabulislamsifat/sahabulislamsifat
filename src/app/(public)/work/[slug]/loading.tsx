export default function CaseStudyLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading case study"
      className="mx-auto max-w-5xl space-y-10 px-4 py-12 sm:px-6"
    >
      <div className="h-6 w-36 animate-pulse rounded-xs bg-surface-solid/60" />

      {/* Case Study Hero Skeleton */}
      <div className="space-y-4 border-b border-line pb-8">
        <div className="h-4 w-48 animate-pulse rounded-xs bg-surface-solid/60" />
        <div className="h-10 w-3/4 animate-pulse rounded-xs bg-surface-solid/80" />
        <div className="h-6 w-full max-w-2xl animate-pulse rounded-xs bg-surface-solid/55" />
        <div className="aspect-video w-full animate-pulse rounded-xs border border-line bg-surface-solid/70" />
      </div>

      {/* Metadata Rail + Prose Blocks */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-3 rounded-sm border border-line bg-surface-solid/45 p-5 lg:col-span-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="h-10 animate-pulse rounded-xs bg-surface-solid/70"
            />
          ))}
        </div>

        <div className="space-y-5 lg:col-span-8">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-32 animate-pulse rounded-sm border border-line bg-surface-solid/50"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
