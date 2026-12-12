const colors: Record<string, string> = {
  concert: 'bg-rose-700',
  conference: 'bg-sky-800',
  sports: 'bg-emerald-800',
  theatre: 'bg-violet-800',
}

/** The ticket colour for a category. Admins may also type other categories. */
export const categoryColor = (category: string) =>
  colors[category.toLowerCase()] ?? 'bg-stone-700'
