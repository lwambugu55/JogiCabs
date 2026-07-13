export type InfoContent = {
  title: string
  tagline: string
  paragraphs: string[]
  bullets?: string[]
  cta: { label: string; to: string }
}

export const INFO_CONTENT: Record<string, InfoContent> = {
  'airport-transfers': {
    title: 'Airport Transfers',
    tagline: 'Pre-arranged pickups for JKIA, Wilson, and Mombasa airports.',
    paragraphs: [
      'Flying in or out of Nairobi? Book your pickup ahead of time and your driver will track your flight, adjusting for delays so you\'re never left waiting at arrivals.',
      'Meet-and-greet service is available on request — your driver waits inside the terminal with a name board instead of at the curb.',
    ],
    bullets: ['Live flight tracking', 'Meet-and-greet on request', 'Fixed quote before you fly'],
    cta: { label: 'Request an airport quote', to: '/' },
  },
  'inter-city-travel': {
    title: 'Inter-City Travel',
    tagline: 'Comfortable, vetted rides between Nairobi, Mombasa, Kisumu, and beyond.',
    paragraphs: [
      'For longer routes between major towns, we match you with drivers experienced on that specific corridor and vehicles suited for the distance.',
      'Multiple stopovers are supported at booking — add every stop along your route and get one combined quote for the whole trip.',
    ],
    bullets: ['Experienced long-distance drivers', 'Multi-stop routing', 'One quote for the full journey'],
    cta: { label: 'Plan an inter-city trip', to: '/' },
  },
  pricing: {
    title: 'Pricing',
    tagline: 'Transparent, quote-first fares — no surprise charges.',
    paragraphs: [
      "JogiCabs doesn't use dynamic surge pricing. Every ride starts with a quote: tell us your pickup, drop-off, and any stops, and our dispatch team calculates a fair fare based on distance and vehicle class before you commit.",
      'Corporate accounts get monthly consolidated invoicing instead of per-ride payment — see the Safari Business page for details.',
    ],
    bullets: ['No surge pricing', 'Fare confirmed before pickup', 'Monthly invoicing for business accounts'],
    cta: { label: 'Get a fare quote', to: '/' },
  },
  'safari-business': {
    title: 'Safari Business',
    tagline: 'Corporate travel accounts for teams that move often.',
    paragraphs: [
      'Safari Business gives your company a dedicated dashboard for booking, tracking, and reporting on employee travel — with monthly consolidated invoicing instead of individual receipts.',
      'Accounts can set spending policies per employee and get priority dispatch during business hours.',
    ],
    bullets: ['Dedicated company dashboard', 'Monthly consolidated invoicing', 'Priority business-hours dispatch'],
    cta: { label: 'Talk to our business team', to: '/info/corporate-api' },
  },
  'driver-partners': {
    title: 'Driver Partners',
    tagline: 'Drive with JogiCabs — your vehicle, your schedule.',
    paragraphs: [
      "We're always registering vetted, licensed drivers across Nairobi and beyond. Partners keep the majority of every fare and choose which quote requests to accept.",
      'Sign up takes a few minutes — you\'ll need a valid driving license, vehicle registration, and a recent vehicle in good condition.',
    ],
    bullets: ['Keep the majority of every fare', 'Choose your own hours', 'Fast driver verification'],
    cta: { label: 'Already a driver? Log in', to: '/auth?portal=driver' },
  },
  'fleet-management': {
    title: 'Fleet Management',
    tagline: 'Tools for dispatchers to run a fleet, not just track it.',
    paragraphs: [
      'The dispatcher dashboard gives admins a live view of every pending request, active trip, and completed ride, plus a driver roster with vehicle and rating details.',
      'Adding a driver to the fleet takes one form — name, contact, license, and vehicle details — and they\'re immediately eligible for dispatch.',
    ],
    bullets: ['Live dispatcher dashboard', 'One-form driver onboarding', 'Full ride history per driver'],
    cta: { label: 'Open the dispatcher dashboard', to: '/admin' },
  },
  'corporate-api': {
    title: 'Corporate API',
    tagline: 'Programmatic access for partners who need to book at scale.',
    paragraphs: [
      "For corporate accounts with high booking volume, we're building API access so you can request quotes and track trips directly from your own systems instead of the dashboard.",
      "This is available to Safari Business accounts on request — reach out and our team will scope integration details with you directly.",
    ],
    cta: { label: 'Back to Safari Business', to: '/info/safari-business' },
  },
}
