"use client";
import { useEffect, useState } from "react";
import {
  api,
  endpoint,
  label,
  message,
  post,
  RequestError,
  state,
  type Catalog,
  type Kind,
  type Row,
} from "./client.js";
import { DocumentEditor } from "./document-editor.js";

export function Admin() {
  const [catalog, setCatalog] = useState<Catalog | null>(null),
    [login, setLogin] = useState(false),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const [kind, setKind] = useState<Kind>("pages"),
    [entry, setEntry] = useState<Row | null>(null),
    [locale, setLocale] = useState(""),
    [search, setSearch] = useState(""),
    [model, setModel] = useState("");
  const [dirty, setDirty] = useState(false);
  function report(e: unknown) {
    if (e instanceof RequestError && e.status === 401) {
      setLogin(true);
      setCatalog(null);
      setEntry(null);
      setDirty(false);
    }
    setError(message(e));
  }
  async function refresh() {
    const data = await api<Catalog>(endpoint);
    setCatalog(data);
    setLocale((current) =>
      data.site.locales.includes(current) ? current : data.site.defaultLocale,
    );
    return data;
  }
  useEffect(() => {
    refresh().catch((e) => {
      report(e);
      if (e instanceof RequestError && e.status === 401) setError("");
    });
  }, []);
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  function leave() {
    return !dirty || window.confirm("Discard unsaved changes?");
  }
  function collection(next: Kind) {
    if (!leave()) return;
    setDirty(false);
    setKind(next);
    setEntry(null);
    setSearch("");
    setModel("");
    setError("");
  }
  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (e) {
      report(e);
    } finally {
      setBusy(false);
    }
  }
  const brand = (
    <span className="cms-brand">
      <span aria-hidden="true" className="cms-mark">
        C
      </span>
      CMS
    </span>
  );
  if (login)
    return (
      <main className="cms cms-login">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const password = new FormData(e.currentTarget).get("password");
            void run(async () => {
              await post({ password }, "/api/cms/auth/password");
              await refresh();
              setLogin(false);
            });
          }}
        >
          {brand}
          <h1>Sign in</h1>
          <label>
            Password
            <input name="password" type="password" autoComplete="current-password" required />
          </label>
          {error && <p role="alert">{error}</p>}
          <button className="primary" disabled={busy}>
            Sign in
          </button>
        </form>
      </main>
    );
  if (!catalog)
    return (
      <main className="cms cms-login">
        <p role="status">{error || "Loading CMS…"}</p>
        {error && (
          <button
            onClick={() =>
              void run(async () => {
                await refresh();
              })
            }
          >
            Retry
          </button>
        )}
      </main>
    );
  const rows = catalog.entries.filter((row) => row.kind === kind);
  const documents = Array.from(new Map(rows.map((row) => [row.id, row])).values());
  const models = Object.keys(catalog.site[kind] ?? {});
  function display(row: Row) {
    return (
      rows.find((r) => r.id === row.id && r.scope === locale)?.title ||
      rows.find((r) => r.id === row.id && r.title)?.title ||
      label(row.model)
    );
  }
  const filtered = documents.filter((row) =>
    display(row).toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <main className="cms cms-shell">
      <aside>
        {brand}
        <div className="cms-caption">Collections</div>
        <nav>
          {(["pages", "posts"] as const).map((k) => (
            <button
              key={k}
              disabled={busy}
              aria-current={k === kind ? "page" : undefined}
              onClick={() => collection(k)}
            >
              <span aria-hidden="true">{k === "pages" ? "▤" : "▥"}</span>
              {label(k)}
            </button>
          ))}
        </nav>
        <button
          className="cms-logout"
          disabled={busy}
          onClick={() => {
            if (leave())
              void run(async () => {
                await post({}, "/api/cms/auth/sign-out");
                setCatalog(null);
                setLogin(true);
                setEntry(null);
                setDirty(false);
              });
          }}
        >
          Sign out ↗
        </button>
      </aside>
      <section className="cms-work">
        <header>
          <button onClick={() => collection(kind)} disabled={busy}>
            Collections
          </button>
          <span>/</span>
          <button onClick={() => collection(kind)} disabled={busy}>
            {label(kind)}
          </button>
          {entry && (
            <>
              <span>/</span>
              <strong>{display(entry)}</strong>
            </>
          )}
        </header>
        {error && (
          <p className="cms-alert" role="alert">
            {error}
          </p>
        )}
        {entry ? (
          <DocumentEditor
            key={entry.id}
            row={entry}
            entries={rows}
            clearError={() => setError("")}
            site={catalog.site}
            locale={locale}
            busy={busy}
            setBusy={setBusy}
            dirty={dirty}
            setDirty={setDirty}
            report={report}
            refresh={refresh}
          />
        ) : (
          <section className="cms-body">
            <div className="cms-heading">
              <h1>{label(kind)}</h1>
              <div className="cms-actions">
                {models.length > 1 && (
                  <select
                    aria-label="Content model"
                    value={model || models[0]}
                    onChange={(e) => setModel(e.target.value)}
                  >
                    {models.map((m) => (
                      <option key={m}>{m}</option>
                    ))}
                  </select>
                )}
                <button
                  className="primary"
                  disabled={busy || !models.length}
                  onClick={() =>
                    void run(async () => {
                      const id = await post<string>({
                        operation: "create",
                        kind,
                        model: model || models[0],
                      });
                      const next = await refresh();
                      setEntry(next.entries.find((r) => r.id === id)!);
                    })
                  }
                >
                  + Create new
                </button>
              </div>
            </div>
            <div className="cms-tools">
              <input
                type="search"
                aria-label="Search documents"
                placeholder={"Search " + kind + "…"}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <select
                aria-label="Display language"
                value={locale}
                onChange={(e) => setLocale(e.target.value)}
              >
                {catalog.site.locales.map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </div>
            <div className="cms-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Model</th>
                    {catalog.site.locales.map((l) => (
                      <th key={l}>{l.toUpperCase()}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((row) => (
                    <tr key={row.id}>
                      <td>
                        <button
                          className="cms-link"
                          onClick={() => {
                            setEntry(row);
                            setError("");
                          }}
                        >
                          {display(row)}
                        </button>
                      </td>
                      <td>{label(row.model)}</td>
                      {catalog.site.locales.map((l) => {
                        const status = state(rows.find((r) => r.id === row.id && r.scope === l));
                        return (
                          <td key={l}>
                            <span className="cms-state" data-state={status}>
                              {status}
                            </span>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!filtered.length && (
              <p>{search ? "No matching documents." : "No " + kind + " yet."}</p>
            )}
          </section>
        )}
      </section>
    </main>
  );
}
