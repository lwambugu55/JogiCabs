import { Resend } from 'resend'

const FROM = process.env.MAIL_FROM ?? 'JogiCabs <onboarding@resend.dev>'
const ORIGIN = process.env.FRONTEND_ORIGIN ?? 'http://localhost:5173'

function getResend() {
  if (!process.env.RESEND_API_KEY) {
    throw new Error('RESEND_API_KEY is not configured')
  }
  return new Resend(process.env.RESEND_API_KEY)
}

export async function sendDriverSetupEmail(driver: { name: string; email: string }, setupToken: string) {
  const url = `${ORIGIN}/driver/set-password?token=${setupToken}`
  await getResend().emails.send({
    from: FROM,
    to: driver.email,
    subject: 'Set up your JogiCabs driver account',
    html: `<p>Hi ${driver.name},</p><p>An admin added you as a driver on JogiCabs. Set your password to activate your account and access your driver dashboard:</p><p><a href="${url}">${url}</a></p><p>This link expires in 7 days.</p>`,
  })
}

export async function sendPasswordResetEmail(
  account: { name: string; email: string },
  resetToken: string,
  portal: 'passenger' | 'driver'
) {
  const url =
    portal === 'driver'
      ? `${ORIGIN}/driver/reset-password?token=${resetToken}`
      : `${ORIGIN}/reset-password?token=${resetToken}`
  await getResend().emails.send({
    from: FROM,
    to: account.email,
    subject: 'Reset your JogiCabs password',
    html: `<p>Hi ${account.name},</p><p>We received a request to reset your JogiCabs password. Click below to choose a new one:</p><p><a href="${url}">${url}</a></p><p>This link expires in 1 hour. If you didn't request this, you can safely ignore this email.</p>`,
  })
}

export async function sendQuoteReadyEmail(recipient: { name: string; email: string }, fare: number) {
  const url = `${ORIGIN}/trips`
  await getResend().emails.send({
    from: FROM,
    to: recipient.email,
    subject: 'Your JogiCabs quotation is ready',
    html: `<p>Hi ${recipient.name},</p><p>Your trip quotation is ready: <strong>KES ${fare.toLocaleString()}</strong>.</p><p>Check your trip and confirm it on your dashboard:</p><p><a href="${url}">${url}</a></p>`,
  })
}
