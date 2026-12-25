/** Placeholder with the same layout as the loaded page, to avoid jumps. */
export default function Skeleton() {
  return (
    <div role="status" className="flex flex-col gap-4 sm:gap-5">
      <span className="sr-only">Loading weather…</span>
      <div className="skeleton h-96" />
      <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
        <div className="skeleton h-72 sm:col-span-2 lg:row-span-2 lg:h-auto" />
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="skeleton h-40" />
        ))}
        <div className="skeleton h-32 sm:col-span-2 lg:col-span-4" />
      </div>
      <div className="skeleton h-52" />
      <div className="grid gap-4 sm:gap-5 lg:grid-cols-5">
        <div className="skeleton h-80 lg:col-span-3" />
        <div className="skeleton h-96 lg:col-span-2" />
      </div>
    </div>
  );
}
