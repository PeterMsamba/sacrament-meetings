export default function Loading() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" aria-busy="true">
      {Array.from({ length: 5 }).map((_, index) => (
        <div
          key={index}
          className="h-40 rounded-lg border border-gray-200 bg-white p-5 shadow-sm animate-pulse"
        />
      ))}
    </div>
  );
}