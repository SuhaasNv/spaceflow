// Bridges Clerk's session token to Axios interceptors.
// Clerk's getToken (from useAuth) is only callable inside React components.
// This store captures the function at mount time so plain HTTP clients
// can attach Authorization headers without needing React context.

type GetTokenFn = (options?: { template?: string }) => Promise<string | null>;

let _getToken: GetTokenFn | null = null;

export const setClerkGetToken = (fn: GetTokenFn): void => {
  _getToken = fn;
};

export const getClerkToken = async (): Promise<string | null> => {
  if (!_getToken) return null;
  try {
    return await _getToken();
  } catch {
    return null;
  }
};
