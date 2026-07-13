import { Resend } from 'resend'

const FROM = process.env.MAIL_FROM ?? 'JogiCabs <onboarding@resend.dev>'

export async function sendDriverSetupEmail(driver: { name: string; email: string }, setupToken: string) {
  if (!process.env.RESEND_API_KEY) {
    throw new Error('RESEND_API_KEY is not configured')
  }

  const resend = new Resend(process.env.RESEND_API_KEY)
  const url = `${process.env.FRONTEND_ORIGIN ?? 'http://localhost:5173'}/driver/set-password?token=${setupToken}`
  await resend.emails.send({
    from: FROM,
    to: driver.email,
    subject: 'Set up your JogiCabs driver account',
    html: `<p>Hi ${driver.name},</p><p>An admin added you as a driver on JogiCabs. Set your password to activate your account and access your driver dashboard:</p><p><a href="${url}">${url}</a></p><p>This link expires in 7 days.</p>`,
  })
}
