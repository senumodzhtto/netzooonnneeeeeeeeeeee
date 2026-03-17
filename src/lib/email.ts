/**
 * Email Service
 * =============
 * Abstraction layer for sending transactional emails.
 *
 * Currently implemented as a no-op logger.
 * To enable real email delivery, install nodemailer:
 *   npm install nodemailer @types/nodemailer
 *
 * Then uncomment the SMTP section below and set these env vars:
 *   SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS, SMTP_FROM
 */

export interface EmailPayload {
  to: string
  subject: string
  html: string
  text?: string
}

// ─── Send email ──────────────────────────────────────────────────────────────
export async function sendEmail(payload: EmailPayload): Promise<void> {
  if (process.env.NODE_ENV === 'development') {
    console.log('[Email]', {
      to: payload.to,
      subject: payload.subject,
      preview: payload.text?.slice(0, 100),
    })
    return
  }

  // ── SMTP implementation (uncomment when nodemailer is installed) ──
  // const nodemailer = await import('nodemailer')
  // const transporter = nodemailer.createTransport({
  //   host: process.env.SMTP_HOST,
  //   port: Number(process.env.SMTP_PORT || 587),
  //   secure: process.env.SMTP_SECURE === 'true',
  //   auth: {
  //     user: process.env.SMTP_USER,
  //     pass: process.env.SMTP_PASS,
  //   },
  // })
  // await transporter.sendMail({
  //   from: process.env.SMTP_FROM || 'NETZONE <noreply@netzone.lk>',
  //   ...payload,
  // })
}

// ─── Email templates ─────────────────────────────────────────────────────────

export async function sendWelcomeEmail(to: string, name: string) {
  return sendEmail({
    to,
    subject: 'Welcome to NETZONE!',
    text: `Hi ${name}, welcome to NETZONE. Your account is ready.`,
    html: `
      <h2>Welcome to NETZONE, ${name}!</h2>
      <p>Your account has been created. Browse our plans and get connected.</p>
      <p><a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard">Go to Dashboard</a></p>
    `,
  })
}

export async function sendPaymentApprovedEmail(to: string, name: string, planName: string) {
  return sendEmail({
    to,
    subject: 'Payment Approved – Your NETZONE service is ready',
    text: `Hi ${name}, your payment for ${planName} has been approved. Your V2Ray config is ready in your dashboard.`,
    html: `
      <h2>Payment Approved!</h2>
      <p>Hi ${name},</p>
      <p>Your payment for the <strong>${planName}</strong> plan has been approved.</p>
      <p>Your V2Ray account has been generated and is ready to use.</p>
      <p><a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard">View your config</a></p>
    `,
  })
}

export async function sendPaymentRejectedEmail(
  to: string,
  name: string,
  reason: string
) {
  return sendEmail({
    to,
    subject: 'Payment Update – Action Required',
    text: `Hi ${name}, your payment was not approved. Reason: ${reason}. Please resubmit.`,
    html: `
      <h2>Payment Not Approved</h2>
      <p>Hi ${name},</p>
      <p>Unfortunately your payment proof was not approved for the following reason:</p>
      <blockquote>${reason}</blockquote>
      <p>Please resubmit your payment proof in your dashboard.</p>
      <p><a href="${process.env.NEXT_PUBLIC_APP_URL}/orders">Go to Orders</a></p>
    `,
  })
}

export async function sendOrderCreatedEmail(to: string, name: string, planName: string, amount: number) {
  return sendEmail({
    to,
    subject: `Order Received – ${planName} Plan`,
    text: `Hi ${name}, we received your order for ${planName} ($${amount}). Please upload your payment proof.`,
    html: `
      <h2>Order Received</h2>
      <p>Hi ${name},</p>
      <p>We've received your order for the <strong>${planName}</strong> plan ($${amount}).</p>
      <p>Please upload your payment proof to proceed.</p>
      <p><a href="${process.env.NEXT_PUBLIC_APP_URL}/orders">Upload Payment Proof</a></p>
    `,
  })
}

export async function sendTicketReplyEmail(to: string, name: string, subject: string) {
  return sendEmail({
    to,
    subject: `Re: ${subject} – NETZONE Support`,
    text: `Hi ${name}, our support team has replied to your ticket: "${subject}". Log in to view the reply.`,
    html: `
      <h2>Support Reply</h2>
      <p>Hi ${name},</p>
      <p>Our support team has replied to your ticket: <strong>${subject}</strong>.</p>
      <p><a href="${process.env.NEXT_PUBLIC_APP_URL}/support">View Reply</a></p>
    `,
  })
}
