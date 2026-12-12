export function ErrorMessage({ message }: { message: string }) {
  if (!message) return null
  return (
    <p
      role="alert"
      className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm font-medium text-red-900"
    >
      {message}
    </p>
  )
}
