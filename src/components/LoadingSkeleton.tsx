export default function LoadingSkeleton() {
  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-8 animate-pulse space-y-8">
      {/* Breadcrumb skeleton */}
      <div className="h-4 bg-amber-900/10 dark:bg-amber-100/10 rounded w-1/4"></div>
      
      {/* Header section skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
        <div className="md:col-span-1 aspect-3/4 bg-amber-900/10 dark:bg-amber-100/10 rounded-lg border border-gold/20 h-96"></div>
        <div className="md:col-span-2 space-y-4">
          <div className="h-8 bg-amber-900/10 dark:bg-amber-100/10 rounded w-1/3"></div>
          <div className="h-12 bg-amber-900/10 dark:bg-amber-100/10 rounded w-3/4"></div>
          <div className="h-6 bg-amber-900/10 dark:bg-amber-100/10 rounded w-1/2"></div>
          <div className="space-y-2 pt-4">
            <div className="h-4 bg-amber-900/10 dark:bg-amber-100/10 rounded w-full"></div>
            <div className="h-4 bg-amber-900/10 dark:bg-amber-100/10 rounded w-full"></div>
            <div className="h-4 bg-amber-900/10 dark:bg-amber-100/10 rounded w-2/3"></div>
          </div>
        </div>
      </div>

      {/* Content blocks skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-1 space-y-4">
          <div className="h-6 bg-amber-900/10 dark:bg-amber-100/10 rounded w-1/2 mb-4"></div>
          <div className="h-4 bg-amber-900/10 dark:bg-amber-100/10 rounded w-full"></div>
          <div className="h-4 bg-amber-900/10 dark:bg-amber-100/10 rounded w-5/6"></div>
          <div className="h-4 bg-amber-900/10 dark:bg-amber-100/10 rounded w-4/5"></div>
        </div>
        <div className="md:col-span-2 space-y-6">
          <div className="h-6 bg-amber-900/10 dark:bg-amber-100/10 rounded w-1/3 mb-4"></div>
          <div className="h-4 bg-amber-900/10 dark:bg-amber-100/10 rounded w-full"></div>
          <div className="h-4 bg-amber-900/10 dark:bg-amber-100/10 rounded w-full"></div>
          <div className="h-4 bg-amber-900/10 dark:bg-amber-100/10 rounded w-full"></div>
          <div className="h-4 bg-amber-900/10 dark:bg-amber-100/10 rounded w-full"></div>
        </div>
        <div className="md:col-span-1 space-y-4">
          <div className="h-6 bg-amber-900/10 dark:bg-amber-100/10 rounded w-1/2 mb-4"></div>
          <div className="h-16 bg-amber-900/10 dark:bg-amber-100/10 rounded-lg"></div>
          <div className="h-16 bg-amber-900/10 dark:bg-amber-100/10 rounded-lg"></div>
        </div>
      </div>
    </div>
  );
}
