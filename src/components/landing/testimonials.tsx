const testimonials = [
  { name: 'Kasun P.', location: 'Colombo, LK', text: 'Setup was instant. Got my V2Ray config within minutes of payment approval. Speeds are incredible.', stars: 5 },
  { name: 'Amal F.', location: 'Galle, LK', text: 'The dashboard makes it super easy to track my subscription. Support team is very responsive too.', stars: 5 },
  { name: 'Nimal R.', location: 'Kandy, LK', text: 'Best VPN service I\'ve used in Sri Lanka. No throttling, works on all my devices seamlessly.', stars: 5 },
]

export function Testimonials() {
  return (
    <section className="py-24 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4" style={{ fontFamily: 'Orbitron, monospace' }}>
            WHAT CUSTOMERS <span className="text-cyan-400">SAY</span>
          </h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map(({ name, location, text, stars }) => (
            <div key={name} className="gradient-border rounded-2xl p-6">
              <div className="flex gap-0.5 mb-4">
                {Array.from({ length: stars }).map((_, i) => (
                  <span key={i} className="text-yellow-400 text-sm">★</span>
                ))}
              </div>
              <p className="text-gray-300 text-sm leading-relaxed mb-5">&ldquo;{text}&rdquo;</p>
              <div>
                <p className="text-white font-semibold text-sm">{name}</p>
                <p className="text-gray-500 text-xs">{location}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
