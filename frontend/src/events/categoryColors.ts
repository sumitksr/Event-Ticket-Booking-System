const colors: Record<string, string> = {
  concert: 'bg-rose-100 text-rose-900',
  conference: 'bg-sky-100 text-sky-900',
  sports: 'bg-emerald-100 text-emerald-900',
  theatre: 'bg-violet-100 text-violet-900',
}

/** The ticket colours for a category. Admins may also type other categories. */
export const categoryColor = (category: string) =>
  colors[category.toLowerCase()] ?? 'bg-stone-200 text-stone-900'
