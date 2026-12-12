/**
 * The dashed line and side notches that make a card look like a ticket. The
 * card needs a stone-200 border and overflow-hidden.
 */
export function TearLine() {
  const notch =
    'absolute top-1/2 size-5 -translate-y-1/2 rounded-full border border-stone-200 bg-page'

  return (
    <div aria-hidden="true" className="relative h-5">
      <div className="absolute inset-x-5 top-1/2 border-t-2 border-dashed border-stone-200" />
      <div className={`${notch} -left-2.5`} />
      <div className={`${notch} -right-2.5`} />
    </div>
  )
}
