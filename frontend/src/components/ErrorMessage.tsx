export function ErrorMessage({ message }: { message: string }) {
  if (!message) return null
  return (
    <p
      role="alert"
      className="border-l-4 border-black bg-gray-100 p-3 text-sm font-medium"
    >
      {message}
    </p>
  )
}
