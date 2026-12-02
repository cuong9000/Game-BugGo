import { createHash } from "node:crypto";

export function createSupabaseAuth(
  { url = process.env.SUPABASE_URL, key = process.env.SUPABASE_PUBLISHABLE_KEY,
    siteOrigin = process.env.BUGGO_ORIGIN } = {}, request = fetch
) {
  if (!url || !key || !siteOrigin) return null;
  if (!key.startsWith("sb_publishable_")) throw new Error("SUPABASE_PUBLISHABLE_KEY must be a publishable key.");
  const endpoint = new URL(url);
  const origin = new URL(siteOrigin);
  const local = ["localhost", "127.0.0.1"].includes(origin.hostname);
  if (endpoint.protocol !== "https:" || endpoint.origin !== url.replace(/\/$/, "") ||
      (origin.protocol !== "https:" && (!local || origin.protocol !== "http:")) ||
      origin.origin !== siteOrigin.replace(/\/$/, "")) {
    throw new Error("Check SUPABASE_URL and BUGGO_ORIGIN. Use an HTTPS origin outside localhost.");
  }
  const callback = new URL("/api/auth/google/callback", origin);
  const headers = { apikey: key };
  const call = async (path, options) => {
    const response = await request(new URL("/auth/v1/" + path, endpoint), {
      ...options, redirect: "error", signal: AbortSignal.timeout(7000),
      headers: { ...headers, ...options.headers }
    });
    if (!response.ok) throw new Error("Supabase Auth rejected the request.");
    return response.json();
  };

  return {
    host: origin.host,
    authorize(verifier) {
      const next = new URL("/auth/v1/authorize", endpoint);
      next.search = new URLSearchParams({
        provider: "google", redirect_to: callback.href,
        code_challenge: createHash("sha256").update(verifier).digest("base64url"),
        code_challenge_method: "s256", scopes: "openid profile email", prompt: "select_account"
      });
      return next.href;
    },
    async verify(code, verifier) {
      const session = await call("token?grant_type=pkce", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ auth_code: code, code_verifier: verifier })
      });
      if (typeof session.access_token !== "string" || !session.access_token) throw new Error("Auth token unavailable.");
      // Read the authenticated identity from the provider instead of accepting browser-supplied profile fields.
      const account = await call("user", { headers: { Authorization: "Bearer " + session.access_token } });
      const identity = account.identities?.find(item => item.provider === "google");
      const google = identity?.identity_data;
      const sub = google?.sub ?? identity?.id;
      if (typeof sub !== "string" || sub.length < 1 || sub.length > 128 ||
          !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(account.id ?? "")) {
        throw new Error("Verified Google identity unavailable.");
      }
      return { id: account.id, sub, name: google?.full_name || google?.name, picture: google?.avatar_url || google?.picture };
    }
  };
}
