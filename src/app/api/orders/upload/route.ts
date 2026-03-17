import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import { saveUploadedFile } from '@/lib/upload'

export async function POST(req: NextRequest) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const formData = await req.formData()
    const file = formData.get('file') as File | null
    const orderId = formData.get('orderId') as string | null

    if (!file) return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    if (!orderId) return NextResponse.json({ error: 'Order ID required' }, { status: 400 })

    // Verify order belongs to user
    const order = await prisma.order.findFirst({
      where: { id: orderId, userId: session.userId },
    })
    if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 })

    if (!['PENDING_PAYMENT', 'REJECTED'].includes(order.status)) {
      return NextResponse.json(
        { error: 'Cannot upload proof for this order status' },
        { status: 400 }
      )
    }

    const uploadResult = await saveUploadedFile(file, 'payments')
    if (!uploadResult.success) {
      return NextResponse.json({ error: uploadResult.error }, { status: 400 })
    }

    // Save proof to DB
    const proof = await prisma.paymentProof.create({
      data: {
        orderId,
        fileUrl: uploadResult.fileUrl!,
        fileName: uploadResult.fileName!,
        fileSize: uploadResult.fileSize!,
        mimeType: uploadResult.mimeType!,
      },
    })

    // Update order status
    await prisma.order.update({
      where: { id: orderId },
      data: {
        status: 'PAYMENT_SUBMITTED',
        rejectionReason: null,
      },
    })

    await prisma.auditLog.create({
      data: {
        userId: session.userId,
        orderId,
        action: 'PAYMENT_PROOF_UPLOADED',
        details: { fileName: file.name, fileSize: file.size },
      },
    })

    return NextResponse.json({ proof })
  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 })
  }
}
