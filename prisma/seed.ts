import { PrismaClient, UserRole } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Create admin user
  const adminEmail = process.env.ADMIN_SEED_EMAIL || 'admin@netzone.lk'
  const adminPassword = process.env.ADMIN_SEED_PASSWORD || 'Admin@123456'
  const hashedPassword = await bcrypt.hash(adminPassword, 12)

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: 'SENUMODZ',
      password: hashedPassword,
      role: UserRole.ADMIN,
    },
  })
  console.log(`✅ Admin created: ${admin.email}`)

  // Create plans
  const plans = [
    {
      name: 'Basic',
      description: 'Perfect for personal use. Fast, secure, and reliable.',
      price: 5.99,
      durationDays: 30,
      trafficGB: 50,
      connectionLimit: 1,
      sortOrder: 1,
    },
    {
      name: 'Pro',
      description: 'Ideal for power users. More traffic, faster speeds.',
      price: 12.99,
      durationDays: 30,
      trafficGB: 150,
      connectionLimit: 3,
      sortOrder: 2,
    },
    {
      name: 'Premium',
      description: 'Ultimate performance. Unlimited connections, top priority.',
      price: 24.99,
      durationDays: 30,
      trafficGB: 500,
      connectionLimit: 5,
      sortOrder: 3,
    },
  ]

  for (const plan of plans) {
    const created = await prisma.plan.upsert({
      where: { id: plan.name.toLowerCase() },
      update: plan,
      create: { ...plan, id: plan.name.toLowerCase() },
    })
    console.log(`✅ Plan created: ${created.name} - $${created.price}`)
  }

  console.log('\n🎉 Seeding complete!')
  console.log(`\nAdmin credentials:`)
  console.log(`  Email: ${adminEmail}`)
  console.log(`  Password: ${adminPassword}`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
