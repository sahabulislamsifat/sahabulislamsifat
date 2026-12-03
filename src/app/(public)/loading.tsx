export default function PublicHomeLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading portfolio"
      className="mx-auto max-w-6xl space-y-12 px-4 py-12 sm:px-6"
    >
      {/* Hero Split Skeleton */}
      <section className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
        <div className="space-y-5 lg:col-span-7">
          <div className="h-5 w-44 animate-pulse rounded-xs border border-line bg-surface-solid/60" />
          <div className="space-y-3">
            <div className="h-10 w-full max-w-xl animate-pulse rounded-xs bg-surface-solid/75" />
            <div className="h-10 w-4/5 animate-pulse rounded-xs bg-surface-solid/75" />
          </div>
          <div className="h-16 w-full max-w-lg animate-pulse rounded-xs bg-surface-solid/50" />
          <div className="flex flex-wrap gap-3">
            <div className="h-10 w-44 animate-pulse rounded-xs border border-line bg-surface-solid/75" />
            <div className="h-10 w-36 animate-pulse rounded-xs border border-line bg-surface-solid/50" />
          </div>
          <div className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-20 animate-pulse rounded-xs border border-line bg-surface-solid/50"
              />
            ))}
          </div>
        </div>

        <div className="h-[380px] animate-pulse rounded-sm border border-line bg-surface-solid/60 lg:col-span-5" />
      </section>

      {/* Bento Overview Skeleton */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="h-72 animate-pulse rounded-sm border border-line bg-surface-solid/55"
          />
        ))}
      </section>

      {/* Trajectory Timeline Skeleton */}
      <section className="space-y-4">
        <div className="h-6 w-64 animate-pulse rounded-xs bg-surface-solid/70" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-44 animate-pulse rounded-sm border border-line bg-surface-solid/55"
            />
          ))}
        </div>
      </section>
    </div>
  );
}
