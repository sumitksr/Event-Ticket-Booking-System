export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  body?: object
  token?: string
}

/** Sends a request to the API and returns its reply, or throws a readable error. */
export async function sendRequest<Reply>(
  path: string,
  { method = 'GET', body, token }: RequestOptions = {},
): Promise<Reply> {
  let response: Response
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: {
        ...(body && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body && JSON.stringify(body),
    })
  } catch {
    throw new Error('Could not reach the server. Please try again.')
  }

  // 204 means it worked and there is nothing to return.
  if (response.status === 204) return undefined as Reply

  // The reply may not be JSON, for example when a proxy fails.
  const reply = await response.json().catch(() => null)
  if (!response.ok || reply === null) {
    throw new ApiError(
      response.status,
      reply?.error ?? 'Something went wrong. Please try again.',
    )
  }
  return reply
}
