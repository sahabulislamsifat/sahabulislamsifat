export default function StoryLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading engineering story"
      className="mx-auto max-w-6xl space-y-10 px-4 py-12 sm:px-6"
    >
      <div className="space-y-3 border-b border-line pb-8">
        <div className="h-4 w-56 animate-pulse rounded-xs bg-surface-solid/60" />
        <div className="h-11 w-96 max-w-full animate-pulse rounded-xs bg-surface-solid/80" />
        <div className="h-5 w-full max-w-xl animate-pulse rounded-xs bg-surface-solid/55" />
      </div>

      {/* Biography Cards Skeleton */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="h-44 animate-pulse rounded-sm border border-line bg-surface-solid/50"
          />
        ))}
      </div>

      {/* Chapter Rail + Reader */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-2.5 lg:col-span-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-20 animate-pulse rounded-sm border border-line bg-surface-solid/55"
            />
          ))}
        </div>
        <div className="h-96 animate-pulse rounded-sm border border-line bg-surface-solid/45 lg:col-span-8" />
      </div>
    </div>
  );
}
