export default function Loading() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Banner skeleton */}
      <div className="h-48 md:h-64 bg-gradient-to-r from-gray-200 to-gray-300 animate-pulse"></div>
      
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Filter sidebar skeleton */}
          <div className="hidden lg:block">
            <div className="bg-white rounded-xl shadow-sm p-6 space-y-6">
              <div className="h-6 bg-gray-200 rounded w-24 animate-pulse"></div>
              {[1, 2, 3].map(i => (
                <div key={i} className="space-y-2">
                  <div className="h-5 bg-gray-200 rounded w-20 animate-pulse"></div>
                  <div className="space-y-2">
                    {[1, 2, 3].map(j => (
                      <div key={j} className="h-4 bg-gray-200 rounded w-28 animate-pulse"></div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          {/* Products grid skeleton */}
          <div className="lg:col-span-3">
            <div className="flex justify-between items-center mb-6">
              <div className="h-6 bg-gray-200 rounded w-32 animate-pulse"></div>
              <div className="h-10 bg-gray-200 rounded w-40 animate-pulse"></div>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="bg-white rounded-xl shadow-sm overflow-hidden animate-pulse">
                  <div className="aspect-square bg-gray-200"></div>
                  <div className="p-4 space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                    <div className="h-5 bg-gray-200 rounded w-1/3"></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
