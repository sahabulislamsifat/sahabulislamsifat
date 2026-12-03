export default function AdminWorkspaceLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading admin workspace"
      className="space-y-6"
    >
      {/* Workspace Header Skeleton */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-4">
        <div className="space-y-2">
          <div className="h-3 w-36 animate-pulse rounded-xs bg-(--cms-well)" />
          <div className="h-7 w-72 max-w-full animate-pulse rounded-xs bg-(--cms-well)" />
          <div className="h-4 w-96 max-w-full animate-pulse rounded-xs bg-(--cms-well)" />
        </div>
        <div className="h-9 w-36 animate-pulse rounded-xs border border-line bg-(--cms-well)" />
      </div>

      {/* 4-Card KPI Strip Skeleton */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-28 animate-pulse rounded-sm border border-line bg-(--cms-well) p-4"
          />
        ))}
      </div>

      {/* Dual Editor / List Panels Skeleton */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="space-y-2.5 lg:col-span-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-24 animate-pulse rounded-sm border border-line bg-(--cms-well)"
            />
          ))}
        </div>
        <div className="h-[420px] animate-pulse rounded-sm border border-line bg-(--cms-well) lg:col-span-7" />
      </div>
    </div>
  );
}
