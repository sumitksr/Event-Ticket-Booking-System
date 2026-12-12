/** The calendar-style square showing an event's month and day. */
export function DateTile({ isoDate }: { isoDate: string }) {
  const date = new Date(isoDate)

  return (
    <div
      aria-hidden="true"
      className="h-fit w-14 shrink-0 overflow-hidden rounded-md border border-stone-300 bg-white text-center"
    >
      <div className="bg-brand py-0.5 text-xs font-medium text-white uppercase">
        {date.toLocaleDateString(undefined, { month: 'short' })}
      </div>
      <div className="py-1 text-xl font-semibold">{date.getDate()}</div>
    </div>
  )
}
