export type FilterValues = Record<string, string>

/** Turns the filter form's values into the query the search API expects. */
export function toSearchQuery(values: FilterValues) {
  const toCents = (amount: string) => String(Math.round(Number(amount) * 100))
  // Without a time zone these are read as the visitor's local time.
  const startOfDay = (day: string) => new Date(`${day}T00:00:00`).toISOString()
  const endOfDay = (day: string) => new Date(`${day}T23:59:59.999`).toISOString()

  const query = new URLSearchParams()
  const add = (
    name: string,
    value = '',
    convert = (text: string) => text,
  ) => {
    if (value.trim()) query.set(name, convert(value.trim()))
  }

  add('name', values.name)
  add('venue', values.venue)
  add('category', values.category)
  add('from', values.from, startOfDay)
  add('to', values.to, endOfDay)
  add('minPriceCents', values.minPrice, toCents)
  add('maxPriceCents', values.maxPrice, toCents)
  return query.toString()
}
