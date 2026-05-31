export default function MapLegend() {
  const items = [
    { color: '#f97316', label: 'Visited' },
    { color: '#22c55e', label: 'Vegetarian / Vegan' },
    { color: '#14b8a6', label: 'Halal' },
    { color: '#6b7280', label: 'Restaurant' },
  ]

  return (
    <div className="absolute bottom-8 left-3 bg-zinc-900/90 backdrop-blur-sm border border-zinc-700 rounded-xl px-3 py-2.5 text-xs space-y-1.5 z-10">
      {items.map(({ color, label }) => (
        <div key={label} className="flex items-center gap-2">
          <span
            className="w-3 h-3 rounded-full border border-white/30 shrink-0"
            style={{ backgroundColor: color }}
          />
          <span className="text-zinc-300">{label}</span>
        </div>
      ))}
    </div>
  )
}
