/** Sends JSON to the API and returns its reply, or throws a readable error. */
export async function postJson<Reply>(path: string, body: object): Promise<Reply> {
  let response: Response
  try {
    response = await fetch(`/api${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
  } catch {
    throw new Error('Could not reach the server. Please try again.')
  }

  // The reply may not be JSON, for example when a proxy fails.
  const reply = await response.json().catch(() => null)
  if (!response.ok || reply === null) {
    throw new Error(reply?.error ?? 'Something went wrong. Please try again.')
  }
  return reply
}
