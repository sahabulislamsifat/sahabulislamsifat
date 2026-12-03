export default function WorkIndexLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading projects"
      className="mx-auto max-w-6xl space-y-8 px-4 py-12 sm:px-6"
    >
      <div className="space-y-3 border-b border-line pb-6">
        <div className="h-4 w-44 animate-pulse rounded-xs bg-surface-solid/60" />
        <div className="h-9 w-80 max-w-full animate-pulse rounded-xs bg-surface-solid/80" />
        <div className="h-5 w-full max-w-2xl animate-pulse rounded-xs bg-surface-solid/50" />
      </div>

      {/* Filter Strip Skeleton */}
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="h-8 w-24 animate-pulse rounded-xs border border-line bg-surface-solid/60"
          />
        ))}
      </div>

      {/* 2-Column Project Card Grid Skeleton */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="space-y-4 rounded-sm border border-line bg-surface-solid/45 p-5"
          >
            <div className="aspect-video w-full animate-pulse rounded-xs bg-surface-solid/75" />
            <div className="h-6 w-2/3 animate-pulse rounded-xs bg-surface-solid/75" />
            <div className="h-12 w-full animate-pulse rounded-xs bg-surface-solid/55" />
            <div className="flex gap-2">
              <div className="h-5 w-16 animate-pulse rounded-xs bg-surface-solid/60" />
              <div className="h-5 w-20 animate-pulse rounded-xs bg-surface-solid/60" />
              <div className="h-5 w-16 animate-pulse rounded-xs bg-surface-solid/60" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
