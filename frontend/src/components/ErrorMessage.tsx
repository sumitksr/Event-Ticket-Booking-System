export function ErrorMessage({ message }: { message: string }) {
  if (!message) return null
  return (
    <p
      role="alert"
      className="border-l-4 border-red-700 bg-red-50 text-red-900 p-3 text-sm font-medium"
    >
      {message}
    </p>
  )
}
