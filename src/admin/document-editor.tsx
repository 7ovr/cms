"use client";
import { Tabs } from "@base-ui/react/tabs";
import { Button } from "@base-ui/react/button";
import { ChoiceField } from "./choice-field.js";
import { useEffect, useState } from "react";
import { api, post, endpoint, label, type Row } from "./client.js";
import type { Draft, Publication, Snapshot } from "../postgres/index.js";
import type { SiteConfig, ImageValue } from "../schema.js";

interface Props {
  row: Row;
  site: SiteConfig;
  locale: string;
  busy: boolean;
  setBusy: (value: boolean) => void;
  dirty: boolean;
  setDirty: (value: boolean) => void;
  report: (error: unknown) => void;
  clearError: () => void;
  entries: Row[];
  refresh: () => Promise<unknown>;
}

function ImagePreview({ image }: { image: ImageValue }) {
  const [source, setSource] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    setSource("");
    setError("");
    api<{ url: string }>(endpoint + "?view=media&id=" + encodeURIComponent(image.id))
      .then((media) => {
        if (active) setSource(media.url);
      })
      .catch(() => {
        if (active) setError("Image unavailable.");
      });
    return () => {
      active = false;
    };
  }, [image.id]);
  return source ? (
    <img className="cms-thumbnail" src={source} alt={image.decorative ? "" : image.alt} />
  ) : (
    <span>{error || "Loading image…"}</span>
  );
}

export function DocumentEditor(props: Props) {
  const [locale, setLocale] = useState(props.locale);
  const fields = props.site[props.row.kind]?.[props.row.model];
  if (!fields) return <p role="alert">This model is missing from the site configuration.</p>;
  return (
    <section className="cms-body">
      <div className="cms-heading">
        <h1>
          {props.entries.find((r) => r.id === props.row.id && r.scope === (locale || ""))?.title ||
            label(props.row.model)}
        </h1>
        <ChoiceField
          label="Editing"
          visibleLabel
          disabled={props.busy}
          value={locale}
          choices={
            Object.values(fields).some((field) => !field.localized)
              ? [...props.site.locales, ""]
              : props.site.locales
          }
          onChange={(next) => {
            if (props.dirty && !window.confirm("Discard unsaved changes?")) return;
            props.setDirty(false);
            setLocale(next);
          }}
        />
      </div>
      <ScopeEditor key={locale} {...props} locale={locale} />
    </section>
  );
}

function ScopeEditor({
  row,
  site,
  locale,
  busy,
  setBusy,
  dirty,
  setDirty,
  report,
  clearError,
  refresh,
}: Props) {
  const scope = { entryId: row.id, locale: locale || null };
  const query = new URLSearchParams({ entryId: row.id, locale }).toString();
  const fields = site[row.kind]![row.model];
  const [draft, setDraft] = useState<Draft | null>(null),
    [notice, setNotice] = useState(""),
    [view, setView] = useState("Content"),
    [history, setHistory] = useState<Publication[]>([]),
    [preview, setPreview] = useState<Snapshot | null>(null);
  const [reload, setReload] = useState(0);
  useEffect(() => {
    let active = true;
    api<Draft | null>(endpoint + "?view=draft&" + query)
      .then((value) => {
        if (active) setDraft(value ?? { revision: 0, path: null, content: {} });
      })
      .catch((e) => {
        if (active) report(e);
      });
    return () => {
      active = false;
    };
  }, [query, reload]);
  async function run(action: () => Promise<void>) {
    clearError();
    setBusy(true);
    setNotice("");
    try {
      await action();
    } catch (e) {
      report(e);
    } finally {
      setBusy(false);
    }
  }
  function update(name: string, value: string | number | ImageValue | undefined) {
    setDraft((current) => {
      if (!current) return current;
      const content = { ...current.content };
      if (value === undefined) delete content[name];
      else content[name] = value;
      return { ...current, content };
    });
    setDirty(true);
    setNotice("");
  }
  function reset() {
    if (dirty && !window.confirm("Discard unsaved changes?")) return;
    setDirty(false);
    clearError();
    setDraft(null);
    setReload((n) => n + 1);
    setNotice("");
  }
  async function show(next: string) {
    if (next === "Versions")
      setHistory(await api<Publication[]>(endpoint + "?view=history&" + query));
    if (next === "Preview")
      setPreview(await api<Snapshot | null>(endpoint + "?view=preview&" + query));
    setView(next);
  }
  return (
    <Tabs.Root
      value={view}
      onValueChange={(next) => {
        if (typeof next === "string") void run(() => show(next));
      }}
    >
      <Tabs.List activateOnFocus={false} className="cms-tabs" aria-label="Document views">
        {["Content", "Preview", "Versions"].map((tab) => (
          <Tabs.Tab key={tab} value={tab} disabled={busy || !draft || (dirty && tab !== "Content")}>
            {tab}
          </Tabs.Tab>
        ))}
      </Tabs.List>
      <p role="status" className="cms-notice">
        {notice}
      </p>
      {!draft ? (
        <Button disabled={busy} onClick={reset}>
          Reload draft
        </Button>
      ) : (
        <>
          <Tabs.Panel value="Versions">
            <h2>Publication history</h2>
            {!history.length && <p>No published versions.</p>}
            {history.map((item) => (
              <div className="cms-version" key={item.revision}>
                <strong>Version {item.revision}</strong>
                <time>{new Date(item.publishedAt).toLocaleString()}</time>
                <Button
                  disabled={busy}
                  onClick={() =>
                    void run(async () => {
                      const revision = await post<number>({
                        operation: "restore",
                        scope,
                        revision: draft.revision,
                        publication: item.revision,
                      });
                      setDraft({ ...item, revision });
                      setView("Content");
                      setNotice("Restored to draft.");
                      await refresh();
                    })
                  }
                >
                  Restore to draft
                </Button>
              </div>
            ))}
          </Tabs.Panel>
          <Tabs.Panel value="Preview">
            <h2>Draft preview</h2>
            {preview ? (
              <dl>
                {Object.entries(preview.content).map(([key, value]) => (
                  <div key={key}>
                    <dt>{label(key)}</dt>
                    <dd>
                      {typeof value === "object" ? <ImagePreview image={value} /> : String(value)}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p>Save a draft to preview it.</p>
            )}
          </Tabs.Panel>
          <Tabs.Panel value="Content">
            <div className="cms-docbar">
              <span>{dirty ? "Unsaved changes" : "Revision " + draft.revision}</span>
              <div className="cms-actions">
                <Button disabled={busy} onClick={reset}>
                  Reload
                </Button>
                <Button
                  disabled={busy || !dirty}
                  onClick={() =>
                    void run(async () => {
                      const revision = await post<number>({
                        operation: "save",
                        scope,
                        revision: draft.revision,
                        snapshot: { content: draft.content, path: draft.path },
                      });
                      setDraft({ ...draft, revision });
                      setDirty(false);
                      setNotice("Draft saved.");
                      await refresh();
                    })
                  }
                >
                  Save draft
                </Button>
                <Button
                  className="primary"
                  disabled={busy || dirty || !draft.revision}
                  onClick={() =>
                    void run(async () => {
                      const revision = await post<number>({
                        operation: "publish",
                        scope,
                        revision: draft.revision,
                      });
                      setDraft({ ...draft, revision });
                      setNotice("Published.");
                      await refresh();
                    })
                  }
                >
                  Publish
                </Button>
              </div>
            </div>
            <fieldset disabled={busy}>
              {locale && (
                <label>
                  Path
                  <input
                    value={draft.path ?? ""}
                    placeholder="/"
                    onChange={(e) => {
                      setDraft({ ...draft, path: e.target.value || null });
                      setDirty(true);
                    }}
                  />
                </label>
              )}
              {Object.entries(fields)
                .filter(([, field]) => Boolean(field.localized) === Boolean(locale))
                .map(([name, field]) => {
                  const value = draft.content[name];
                  if (field.type === "image") {
                    const image = typeof value === "object" ? value : null;
                    return (
                      <div className="cms-image" key={name}>
                        <label>
                          {label(name)}
                          <input
                            type="file"
                            accept="image/png,image/webp,image/jpeg"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file)
                                void run(async () => {
                                  const result = await api<{ id: string }>(
                                    endpoint + "?operation=upload",
                                    { method: "POST", body: file },
                                  );
                                  update(name, { id: result.id, alt: image?.alt ?? "" });
                                });
                            }}
                          />
                        </label>
                        {image && (
                          <>
                            <ImagePreview image={image} />
                            <label>
                              Alt text
                              <input
                                value={image.alt}
                                onChange={(e) => update(name, { ...image, alt: e.target.value })}
                              />
                            </label>
                            <label>
                              <input
                                type="checkbox"
                                checked={image.decorative ?? false}
                                onChange={(e) =>
                                  update(name, { ...image, decorative: e.target.checked })
                                }
                              />{" "}
                              Decorative image
                            </label>
                            <Button onClick={() => update(name, undefined)}>Remove image</Button>
                          </>
                        )}
                      </div>
                    );
                  }
                  return (
                    <label key={name}>
                      {label(name)}
                      {field.required ? " *" : ""}
                      {field.type === "number" ? (
                        <input
                          type="number"
                          step="any"
                          value={typeof value === "number" ? value : ""}
                          onChange={(e) =>
                            update(name, e.target.value === "" ? undefined : e.target.valueAsNumber)
                          }
                        />
                      ) : (
                        <textarea
                          aria-label={label(name)}
                          rows={/body|summary|description/i.test(name) ? 4 : 1}
                          value={typeof value === "string" ? value : ""}
                          onChange={(e) => update(name, e.target.value)}
                        />
                      )}
                    </label>
                  );
                })}
            </fieldset>
          </Tabs.Panel>
        </>
      )}
    </Tabs.Root>
  );
}
