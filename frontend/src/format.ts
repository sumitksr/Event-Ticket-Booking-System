const money = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
})
// Dates use the visitor's own language and time zone.
const dateTime = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
})

const time = new Intl.DateTimeFormat(undefined, { timeStyle: 'short' })

export const formatMoney = (cents: number) => money.format(cents / 100)

export const formatDateTime = (isoDate: string) =>
  dateTime.format(new Date(isoDate))

export const formatTime = (isoDate: string) => time.format(new Date(isoDate))

export const formatTickets = (count: number) =>
  `${count} ${count === 1 ? 'ticket' : 'tickets'}`
