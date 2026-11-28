CREATE TABLE cms_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind text NOT NULL CHECK (kind IN ('pages', 'posts')),
  model text NOT NULL
);

CREATE TABLE cms_history (
  entry_id uuid NOT NULL REFERENCES cms_entries(id),
  scope text NOT NULL,
  revision integer NOT NULL,
  content jsonb NOT NULL,
  path text,
  published_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (entry_id, scope, revision)
);

CREATE TABLE cms_drafts (
  entry_id uuid NOT NULL REFERENCES cms_entries(id),
  scope text NOT NULL,
  revision integer NOT NULL,
  content jsonb NOT NULL,
  path text,
  live_revision integer,
  public_path text UNIQUE,
  PRIMARY KEY (entry_id, scope),
  FOREIGN KEY (entry_id, scope, live_revision)
    REFERENCES cms_history(entry_id, scope, revision)
);
