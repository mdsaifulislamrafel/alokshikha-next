export default function Loading() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="flex flex-col items-center">
        <div className="w-16 h-16 border-8 border-dashed rounded-full animate-spin border-blue-600"></div>
        <span className="mt-4 text-lg font-medium text-blue-600">Loading...</span>
      </div>
    </div>
  );
}

