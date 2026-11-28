CREATE TABLE cms_editor (
  id text PRIMARY KEY, name text NOT NULL, email text NOT NULL UNIQUE,
  "emailVerified" boolean NOT NULL, image text,
  "createdAt" timestamptz NOT NULL DEFAULT now(), "updatedAt" timestamptz NOT NULL DEFAULT now()
);
INSERT INTO cms_editor (id, name, email, "emailVerified")
VALUES ('site-editor', 'Editor', 'editor@cms.invalid', false);

CREATE TABLE cms_session (
  id text PRIMARY KEY, token text NOT NULL UNIQUE,
  "userId" text NOT NULL REFERENCES cms_editor(id),
  "expiresAt" timestamptz NOT NULL, "ipAddress" text, "userAgent" text,
  "createdAt" timestamptz NOT NULL, "updatedAt" timestamptz NOT NULL
);
CREATE INDEX cms_session_editor ON cms_session("userId");
-- Better Auth validates its complete core schema during initialization.
CREATE TABLE cms_auth_account (
  id text PRIMARY KEY, "accountId" text NOT NULL, "providerId" text NOT NULL,
  "userId" text NOT NULL REFERENCES cms_editor(id), "accessToken" text,
  "refreshToken" text, "idToken" text, "accessTokenExpiresAt" timestamptz,
  "refreshTokenExpiresAt" timestamptz, scope text, password text,
  "createdAt" timestamptz NOT NULL, "updatedAt" timestamptz NOT NULL,
  UNIQUE ("providerId", "accountId")
);
CREATE TABLE cms_auth_verification (
  id text PRIMARY KEY, identifier text NOT NULL, value text NOT NULL,
  "expiresAt" timestamptz NOT NULL, "createdAt" timestamptz NOT NULL, "updatedAt" timestamptz NOT NULL
);
CREATE TABLE cms_login_limits (
  key text PRIMARY KEY, attempts integer NOT NULL, expires_at timestamptz NOT NULL
);
CREATE TABLE cms_media (
  id uuid PRIMARY KEY, pathname text NOT NULL UNIQUE, url text,
  width integer NOT NULL, height integer NOT NULL, bytes integer NOT NULL
);
