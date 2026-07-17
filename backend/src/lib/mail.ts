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

function kes(amount: number) {
  return `KES ${amount.toLocaleString()}`
}

export async function sendQuoteReadyEmail(
  recipient: { name: string; email: string },
  quote: {
    baseFare: number
    distanceCharge: number
    waitingCharge: number
    extraCharges: number
    discount: number
    total: number
    validUntil: Date | null
    terms: string | null
  }
) {
  const url = `${ORIGIN}/trips`
  const rows: [string, number][] = [
    ['Base fare', quote.baseFare],
    ['Distance charge', quote.distanceCharge],
    ['Waiting time charge', quote.waitingCharge],
    ['Extra charges (tolls, parking, etc.)', quote.extraCharges],
  ]
  const lineItems = rows
    .filter(([, amount]) => amount > 0)
    .map(([label, amount]) => `<tr><td style="padding:6px 0;color:#40493d;">${label}</td><td style="padding:6px 0;text-align:right;">${kes(amount)}</td></tr>`)
    .join('')
  const discountRow =
    quote.discount > 0
      ? `<tr><td style="padding:6px 0;color:#40493d;">Discount</td><td style="padding:6px 0;text-align:right;">-${kes(quote.discount)}</td></tr>`
      : ''

  await getResend().emails.send({
    from: FROM,
    to: recipient.email,
    subject: 'Your JogiCabs quotation is ready',
    html: `<p>Hi ${recipient.name},</p><p>Here is your trip quotation:</p>
<table style="width:100%;max-width:420px;border-collapse:collapse;font-family:sans-serif;font-size:14px;">
  ${lineItems}
  ${discountRow}
  <tr><td style="padding:10px 0 0;font-weight:bold;border-top:1px solid #e3e2e2;">Total</td><td style="padding:10px 0 0;text-align:right;font-weight:bold;border-top:1px solid #e3e2e2;">${kes(quote.total)}</td></tr>
</table>
${quote.validUntil ? `<p>This quote is valid until <strong>${quote.validUntil.toLocaleDateString('en-KE', { timeZone: 'Africa/Nairobi', dateStyle: 'long' })}</strong>.</p>` : ''}
${quote.terms ? `<p><strong>Terms:</strong> ${quote.terms}</p>` : ''}
<p>Check your trip and confirm it on your dashboard:</p><p><a href="${url}">${url}</a></p>`,
  })
}

export async function sendNewQuoteRequestEmail(
  adminEmail: string,
  request: {
    referenceId: string
    passengerName: string
    passengerPhone: string
    pickup: string
    dropoff: string
    pickupAt: Date
  }
) {
  const url = `${ORIGIN}/admin`
  await getResend().emails.send({
    from: FROM,
    to: adminEmail,
    subject: `New quote request ${request.referenceId} from ${request.passengerName}`,
    html: `<p>A new quote request has come in:</p><ul><li><strong>Reference:</strong> ${request.referenceId}</li><li><strong>Name:</strong> ${request.passengerName}</li><li><strong>Phone:</strong> ${request.passengerPhone}</li><li><strong>Pickup:</strong> ${request.pickup}</li><li><strong>Dropoff:</strong> ${request.dropoff}</li><li><strong>Pickup time:</strong> ${request.pickupAt.toLocaleString('en-KE', { timeZone: 'Africa/Nairobi' })}</li></ul><p>Review and send a quote from the admin dashboard:</p><p><a href="${url}">${url}</a></p>`,
  })
}
