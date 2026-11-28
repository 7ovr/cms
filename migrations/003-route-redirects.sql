CREATE TABLE cms_route_redirects (
  source_path text PRIMARY KEY,
  entry_id uuid NOT NULL,
  scope text NOT NULL,
  FOREIGN KEY (entry_id, scope) REFERENCES cms_drafts(entry_id, scope)
);
CREATE INDEX cms_route_redirects_translation ON cms_route_redirects(entry_id, scope);
