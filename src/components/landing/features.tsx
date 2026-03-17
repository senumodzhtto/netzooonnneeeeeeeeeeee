import { Shield, Zap, Globe, Lock, BarChart2, Headphones } from 'lucide-react'

const features = [
  {
    icon: Shield,
    title: 'Military-Grade Security',
    description: 'V2Ray protocol with TLS/XTLS encryption protects every byte of your traffic from surveillance.',
  },
  {
    icon: Zap,
    title: 'Blazing Fast Speeds',
    description: 'Optimized servers ensure minimal latency and maximum throughput for streaming and browsing.',
  },
  {
    icon: Globe,
    title: 'Bypass Restrictions',
    description: 'Access any website or service from anywhere. No censorship, no geo-blocks.',
  },
  {
    icon: Lock,
    title: 'Zero Logs Policy',
    description: 'We never store your browsing history, IP address, or connection timestamps. Ever.',
  },
  {
    icon: BarChart2,
    title: 'Usage Dashboard',
    description: 'Monitor your traffic usage, expiry dates, and connection status in real-time.',
  },
  {
    icon: Headphones,
    title: '24/7 Support',
    description: 'Our team is available around the clock to help you with setup and any issues.',
  },
]

export function Features() {
  return (
    <section id="features" className="py-24 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4" style={{ fontFamily: 'Orbitron, monospace' }}>
            WHY <span className="text-cyan-400">NETZONE</span>?
          </h2>
          <p className="text-gray-400 max-w-xl mx-auto">
            Built for performance, privacy, and reliability — everything you need in a modern VPN service.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="gradient-border rounded-2xl p-6 group hover:border-cyan-500/20 transition-all duration-300"
            >
              <div className="w-11 h-11 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center mb-4 group-hover:glow-cyan-sm transition-all">
                <Icon className="w-5 h-5 text-cyan-400" />
              </div>
              <h3 className="font-semibold text-white mb-2">{title}</h3>
              <p className="text-sm text-gray-400 leading-relaxed">{description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
