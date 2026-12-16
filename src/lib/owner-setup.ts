/** Setup proofs stay in memory: never persist them in storage, cookies or a query. */
export function ownerSetupToken(hash: string): string | null {
  const params = new URLSearchParams(hash.replace(/^#/, ""));
  const tokens = params.getAll("token");
  return tokens.length === 1 && /^[A-Za-z0-9_-]{43}$/.test(tokens[0])
    ? tokens[0]
    : null;
}

export function setupPasswordError(
  password: string,
  confirmation: string,
): string {
  if (password.length < 12 || password.length > 128)
    return "Choose a password between 12 and 128 characters.";
  if (password !== confirmation) return "Your passwords do not match.";
  return "";
}
