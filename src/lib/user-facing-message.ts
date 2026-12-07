export const SERVICE_UNAVAILABLE_MESSAGE =
  'This part of the website is not available yet. Please try again later.'

export function userFacingError(err: unknown): string {
  const raw =
    err instanceof Error
      ? err.message
      : typeof err === 'object' && err && 'message' in err
        ? String((err as { message: unknown }).message)
        : ''
  const message = raw.toLowerCase()

  if (!raw || message.includes('supabase is not configured') || message.includes('not configured')) {
    return 'Saving is unavailable right now. Please try again in a moment.'
  }
  if (
    message.includes('invalid login') ||
    message.includes('invalid credentials') ||
    message.includes('email not confirmed')
  ) {
    return 'That email or password is not correct. Please try again.'
  }
  if (message.includes('permission denied for table') || message.includes('42501')) {
    return 'Your administrator sign-in is fine. This list is still locked in the database. Apply the latest permissions update, then reload.'
  }
  if (
    message.includes('jwt') ||
    message.includes('permission') ||
    message.includes('row-level') ||
    message.includes('not authorized')
  ) {
    return 'This could not be saved yet. Apply the latest database update in the membership project, then try again.'
  }
  if (message.includes('duplicate') || message.includes('unique') || message.includes('23505')) {
    return 'That name is already used. Please choose another.'
  }
  if (
    message.includes('payload') ||
    message.includes('too large') ||
    message.includes('mime') ||
    message.includes('file')
  ) {
    return 'That file could not be uploaded. Use a JPG, PNG, or PDF under 8 MB.'
  }
  if (message.includes('failed to fetch') || message.includes('network') || message.includes('fetch')) {
    return 'We could not reach the server. Check your connection and try again.'
  }
  if (message.includes('content_entries') || message.includes('payment_methods') || message.includes('42p01') || message.includes('pgrst205')) {
    return 'The admin tools are not ready yet. Apply the latest database update, then try again.'
  }
  return 'We could not complete that. Please check the form and try again.'
}
