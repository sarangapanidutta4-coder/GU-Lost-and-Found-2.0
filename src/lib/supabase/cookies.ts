export function hasSupabaseAuthCookie(cookies: { name: string }[]) {
  return cookies.some((cookie) => /^sb-.+-auth-token(?:\.\d+)?$/.test(cookie.name));
}
