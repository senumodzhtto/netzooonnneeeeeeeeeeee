export default function Loading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 w-48 bg-white/5 rounded-xl" />
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="h-24 bg-white/3 border border-white/5 rounded-xl" />
        ))}
      </div>
      <div className="h-64 bg-white/3 border border-white/5 rounded-xl" />
    </div>
  )
}
