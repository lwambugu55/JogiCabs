import type { TripStatus } from './api'

export const TRIP_STATUS_META: Record<TripStatus, { label: string; bg: string; color: string }> = {
  QUOTE_REQUESTED: { label: 'Quote Requested', bg: '#ffdeac', color: '#604100' },
  QUOTE_SENT: { label: 'Quote Sent', bg: '#ffdeac', color: '#604100' },
  ACCEPTED: { label: 'Accepted', bg: '#e6efe8', color: '#145C30' },
  PICKING_UP: { label: 'Picking Up', bg: '#e6efe8', color: '#145C30' },
  EN_ROUTE: { label: 'En Route', bg: '#e6efe8', color: '#145C30' },
  ARRIVING: { label: 'Arriving', bg: '#e6efe8', color: '#145C30' },
  COMPLETED: { label: 'Completed', bg: '#e3e2e2', color: '#40493d' },
  CANCELLED: { label: 'Cancelled', bg: '#ffdad6', color: '#93000a' },
}

export const UPCOMING_STATUSES: TripStatus[] = [
  'QUOTE_REQUESTED',
  'QUOTE_SENT',
  'ACCEPTED',
  'PICKING_UP',
  'EN_ROUTE',
  'ARRIVING',
]
