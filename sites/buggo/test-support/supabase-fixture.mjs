import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import { createSupabaseAuth } from "../supabase-auth.mjs";

export function fakeSupabase() {
  const codes = new Map();
  const verified = new Map();
  const url = "https://buggo-fixture.supabase.co";
  const key = "sb_publishable_fixture";
  let auth;
  const serverAuth = {
    get host() { return auth.host; },
    authorize(verifier) { return auth.authorize(verifier); },
    verify(code, verifier) { return auth.verify(code, verifier); }
  };

  return {
    serverAuth,
    connect(origin) {
      auth = createSupabaseAuth({ url, key, siteOrigin: origin }, async (request, options) => {
        assert.equal(request.origin, url);
        assert.equal(options.headers.apikey, key);
        if (request.pathname === "/auth/v1/token") {
          assert.equal(request.searchParams.get("grant_type"), "pkce");
          const { auth_code: code, code_verifier: verifier } = JSON.parse(options.body);
          const grant = codes.get(code);
          const challenge = createHash("sha256").update(verifier).digest("base64url");
          if (!grant || challenge !== grant.challenge) return new Response(null, { status: 400 });
          codes.delete(code);
          const accessToken = randomUUID();
          verified.set(accessToken, grant.profile);
          return Response.json({ access_token: accessToken });
        }
        assert.equal(request.pathname, "/auth/v1/user");
        const token = options.headers.Authorization.replace(/^Bearer /, "");
        const profile = verified.get(token);
        if (!profile) return new Response(null, { status: 401 });
        verified.delete(token);
        return Response.json({
          id: profile.id,
          email: "private@example.test",
          identities: [{
            provider: profile.provider ?? "google",
            id: profile.sub,
            identity_data: { sub: profile.sub, full_name: profile.name, avatar_url: profile.picture }
          }]
        });
      });
    },
    grant(authorizeUrl, profile, overrideChallenge) {
      const next = new URL(authorizeUrl);
      assert.equal(next.origin, url);
      assert.equal(next.pathname, "/auth/v1/authorize");
      assert.equal(next.searchParams.get("provider"), "google");
      assert.equal(next.searchParams.get("code_challenge_method"), "s256");
      assert.match(next.searchParams.get("code_challenge"), /^[A-Za-z0-9_-]{43}$/);
      const code = randomUUID();
      const callback = new URL(next.searchParams.get("redirect_to"));
      assert.equal(callback.pathname, "/api/auth/google/callback");
      codes.set(code, { challenge: overrideChallenge ?? next.searchParams.get("code_challenge"), profile });
      callback.searchParams.set("code", code);
      return callback.href;
    }
  };
}
