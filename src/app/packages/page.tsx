import { prisma } from '@/lib/prisma'
import { Navbar } from '@/components/landing/navbar'
import { Pricing } from '@/components/landing/pricing'
import { Footer } from '@/components/landing/footer'

export const metadata = {
  title: 'Packages – NETZONE',
  description: 'Browse NETZONE VPN service plans and pricing.',
}

export default async function PackagesPage() {
  const plans = await prisma.plan.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: 'asc' },
  })

  return (
    <div className="min-h-screen bg-background cyber-grid">
      <Navbar />
      <div className="pt-20">
        <Pricing plans={plans} />
      </div>
      <Footer />
    </div>
  )
}
