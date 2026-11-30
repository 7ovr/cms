"use client";
import { useAdminLanguage } from "@/admin/i18n";
import { ThemeProvider, useAdminTheme } from "@/admin/theme";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/admin/ui/select";
import { languageLabel } from "@/admin/language-select";
import { Separator } from "@/admin/ui/separator";
import { indexCollections, publicationSummary } from "@/admin/collection-index";
import { publicUrl, seoFields } from "@/admin/seo";
import { DocumentEditor, type DocumentView } from "@/admin/document-editor";
import { StatePanel } from "@/admin/state-panel";
import { AdminLanguageContext, type AdminLanguage } from "@/admin/i18n";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronDownIcon,
  FileTextIcon,
  LanguagesIcon,
  LogOutIcon,
  NewspaperIcon,
  PlusIcon,
  SunMoonIcon,
  UserRoundIcon,
  type LucideIcon,
} from "lucide-react";

import { CollectionTable } from "@/admin/collection-table";
import { defaultList, readList, writeList, type ListLocation } from "@/admin/collection-location";
import { Button } from "@/admin/ui/button";
import { Avatar, AvatarFallback } from "@/admin/ui/avatar";
import { Popover, PopoverContent, PopoverTrigger } from "@/admin/ui/popover";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/admin/ui/breadcrumb";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/admin/ui/dropdown-menu";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/admin/ui/field";
import { Input } from "@/admin/ui/input";
import { Spinner } from "@/admin/ui/spinner";
import {
  api,
  endpoint,
  label,
  message,
  post,
  RequestError,
  type Catalog,
  type Kind,
  type Row,
} from "@/admin/client";
import { DiscardDialog } from "@/admin/discard-dialog";
import { previewPathname } from "@/admin/preview";

function historyPosition() {
  const browser = window as Window & { navigation?: { currentEntry?: { index: number } } };
  return browser.navigation?.currentEntry?.index ?? window.history.state?.cmsPosition ?? 0;
}

const kinds = ["pages", "posts"] as const;

const kindIcons = { pages: FileTextIcon, posts: NewspaperIcon };

interface AdminBrand {
  name: string;
  logoSrc?: string;
}

function Brand({ brand }: { brand?: AdminBrand }) {
  if (brand?.logoSrc)
    return (
      <img
        src={brand.logoSrc}
        alt={brand.name}
        width={32}
        height={32}
        className="size-8 shrink-0 object-contain"
      />
    );
  return (
    <svg role="img" aria-label="7Ovr" viewBox="0 0 24 24" fill="currentColor" className="size-8">
      <rect x="3" y="3" width="8" height="8" transform="rotate(-6 7 7)" />
      <rect x="3" y="13" width="8" height="8" transform="rotate(5 7 17)" />
      <rect x="13" y="13" width="8" height="8" transform="rotate(-4 17 17)" />
      <rect x="13" y="3" width="8" height="8" transform="rotate(15 17 7)" />
    </svg>
  );
}

function SignIn({
  brand,
  changeInterfaceLanguage,
  error,
  busy,
  onSubmit,
}: {
  brand?: AdminBrand;
  changeInterfaceLanguage: (value: AdminLanguage) => void;
  error: string;
  busy: boolean;
  onSubmit: (password: FormDataEntryValue | null) => void;
}) {
  const { t, uiLanguage } = useAdminLanguage();
  const { theme } = useAdminTheme();
  const [passwordMissing, setPasswordMissing] = useState(false);
  return (
    <main
      data-cms-theme={theme}
      lang={uiLanguage}
      className="cms-root flex min-h-dvh items-center justify-center bg-background p-6 font-sans text-foreground antialiased"
    >
      <div className="flex w-full max-w-[22rem] flex-col items-stretch gap-5">
        <header className="flex flex-col items-center gap-5 text-center">
          <Brand brand={brand} />
          <div className="flex flex-col gap-1">
            <h1 className="text-document-title">{t("Sign in")}</h1>
            <p className="text-sm text-muted-foreground">
              {t("Enter the editor password for this site.")}
            </p>
          </div>
        </header>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit(new FormData(event.currentTarget).get("password"));
          }}
        >
          <FieldGroup className="gap-4">
            <Field data-invalid={passwordMissing || error ? true : undefined}>
              <FieldLabel htmlFor="cms-password">{t("Password")}</FieldLabel>
              <Input
                id="cms-password"
                name="password"
                type="password"
                autoComplete="current-password"
                aria-invalid={passwordMissing || error ? true : undefined}
                aria-describedby={passwordMissing ? "cms-password-error" : undefined}
                onInvalid={(event) => {
                  event.preventDefault();
                  setPasswordMissing(true);
                  event.currentTarget.focus();
                }}
                onChange={() => setPasswordMissing(false)}
                required
                autoFocus
              />
              {passwordMissing && (
                <FieldError id="cms-password-error">{t("Password is required.")}</FieldError>
              )}
              {error && !passwordMissing && (
                <StatePanel
                  role="alert"
                  title={t("Sign-in needs your attention")}
                  description={error}
                />
              )}
            </Field>
            <Button type="submit" disabled={busy} className="w-full">
              {busy && <Spinner />}
              {t("Sign in")}
            </Button>
          </FieldGroup>
        </form>

        <Separator />
        <Preferences onChange={changeInterfaceLanguage} />
      </div>
    </main>
  );
}

export interface AdminProps {
  pageNames?:
    | "title"
    | "path"
    | ((page: { model: string; path?: string; locale: string }) => string | undefined);
  defaultLanguage?: AdminLanguage;
  brand?: AdminBrand;
  previewPath?: string;
}

export type { AdminLanguage } from "@/admin/i18n";
export function Admin({ defaultLanguage = "en", ...props }: AdminProps = {}) {
  const [language, setLanguage] = useState<AdminLanguage>(defaultLanguage);
  return (
    <AdminLanguageContext.Provider value={language}>
      <ThemeProvider>
        <Workspace {...props} changeInterfaceLanguage={setLanguage} />
      </ThemeProvider>
    </AdminLanguageContext.Provider>
  );
}
function Preferences({ onChange }: { onChange: (value: AdminLanguage) => void }) {
  const { t, uiLanguage } = useAdminLanguage();
  const { theme, changeTheme } = useAdminTheme();
  return (
    <div className="grid w-full gap-2">
      <PreferenceSelect
        label={t("Interface language")}
        icon={LanguagesIcon}
        value={uiLanguage}
        items={["en", "pl"].map((value) => ({ value, label: languageLabel(value, uiLanguage) }))}
        onChange={(value) => {
          if (value === "en" || value === "pl") onChange(value);
        }}
      />
      <PreferenceSelect
        label={t("Theme")}
        icon={SunMoonIcon}
        value={theme}
        items={[
          { value: "system", label: t("System") },
          { value: "light", label: t("Light") },
          { value: "dark", label: t("Dark") },
        ]}
        onChange={(value) => {
          if (value === "system" || value === "light" || value === "dark") changeTheme(value);
        }}
      />
    </div>
  );
}
function PreferenceSelect({
  label,
  icon: Icon,
  value,
  items,
  onChange,
}: {
  label: string;
  icon: LucideIcon;
  value: string;
  items: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span data-slot="preference-label" className="text-[0.9375rem] font-medium text-foreground">
        {label}
      </span>
      <Select
        items={items}
        value={value}
        onValueChange={(v) => {
          if (v) onChange(v);
        }}
      >
        <SelectTrigger size="sm" aria-label={label} className="w-32 shrink-0 gap-1 px-2 text-xs">
          <Icon aria-hidden="true" className="size-3.5" />
          <SelectValue />
        </SelectTrigger>
        <SelectContent align="end" alignItemWithTrigger={false}>
          <SelectGroup>
            {items.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
}
function Workspace({
  brand,
  pageNames = "title",
  previewPath,
  changeInterfaceLanguage,
}: AdminProps & { changeInterfaceLanguage: (value: AdminLanguage) => void }) {
  const { t, uiLanguage } = useAdminLanguage();
  const { theme } = useAdminTheme();
  const preview = useMemo(() => previewPathname(previewPath), [previewPath]);
  const [catalog, setCatalog] = useState<Catalog | null>(null),
    [login, setLogin] = useState(false),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const [kind, setKind] = useState<Kind>("pages"),
    [entryId, setEntryId] = useState<string | null>(null),
    [locale, setLocale] = useState("");

  const [pagesExpanded, setPagesExpanded] = useState(true);
  const [session, setSession] = useState(0);
  const [dirty, setDirty] = useState(false),
    [leaving, setLeaving] = useState<(() => void) | null>(null);

  const [view, setView] = useState<DocumentView>("content");
  const [list, setList] = useState(defaultList);
  const position = useRef(0);
  const replay = useRef(false);

  function restoreLocation(data: Catalog) {
    const url = new URL(window.location.href);
    const id = url.searchParams.get("entry");
    const row = id ? data.entries.find((item) => item.id === id) : undefined;
    const collection = url.searchParams.get("collection");
    const available = kinds.filter((key) => Object.keys(data.site[key] ?? {}).length);
    const language = url.searchParams.get("locale");
    const tab = url.searchParams.get("tab");
    const nextView =
      row &&
      (tab === "preview" ||
        tab === "history" ||
        (tab === "seo" && seoFields(data.site[row.kind]?.[row.model] ?? {}).length))
        ? tab
        : "content";
    setView(nextView);
    const nextKind =
      row?.kind ?? available.find((key) => key === collection) ?? available[0] ?? "pages";
    setKind(nextKind);
    setList(readList(url.searchParams, nextKind));
    setPagesExpanded(nextKind === "pages");
    setEntryId(row?.id ?? null);
    setLocale(
      language && data.site.locales.includes(language) ? language : data.site.defaultLocale,
    );
    if ((id && !row) || (tab !== null && nextView === "content")) {
      if (!row) url.searchParams.delete("entry");
      if (nextView === "content") url.searchParams.delete("tab");
      window.history.replaceState(window.history.state, "", url);
    }
  }

  function writeLocation(url: URL, replace: boolean) {
    if (url.href === window.location.href) return;
    if (!replace) position.current++;
    window.history[replace ? "replaceState" : "pushState"](
      { ...window.history.state, cmsPosition: position.current },
      "",
      url,
    );
  }

  function changeList(next: ListLocation, replace = false) {
    const url = new URL(window.location.href);
    writeList(url.searchParams, next);
    writeLocation(url, replace);
    setList(next);
  }

  function navigate(
    nextKind: Kind,
    id: string | null,
    language: string,
    nextView: DocumentView = "content",
    replace = false,
  ) {
    const url = new URL(window.location.href);
    if (nextView === "content") url.searchParams.delete("tab");
    else url.searchParams.set("tab", nextView);
    if (nextKind === "pages") url.searchParams.delete("collection");
    else url.searchParams.set("collection", nextKind);
    if (id) url.searchParams.set("entry", id);
    else url.searchParams.delete("entry");
    if (language && language !== catalog?.site.defaultLocale)
      url.searchParams.set("locale", language);
    else url.searchParams.delete("locale");
    if (kind !== nextKind) {
      writeList(url.searchParams, defaultList);
      setList(defaultList);
    }
    writeLocation(url, replace);
    setView(nextView);
    setKind(nextKind);
    if (kind !== nextKind || entryId !== id || !id) setPagesExpanded(nextKind === "pages");
    setEntryId(id);
    setLocale(language);
    setError("");
  }

  useEffect(() => {
    position.current = historyPosition();
    window.history.replaceState({ ...window.history.state, cmsPosition: position.current }, "");
  }, []);
  useEffect(() => {
    if (!catalog) return;
    function onPop() {
      const next = historyPosition();
      const delta = next - position.current;
      if (!delta && !replay.current) return;
      const params = new URLSearchParams(window.location.search);
      const sameDraft =
        entryId !== null &&
        entryId === params.get("entry") &&
        locale === (params.get("locale") ?? catalog!.site.defaultLocale);
      if (!sameDraft && (dirty || busy) && !replay.current) {
        window.history.go(-delta);
        if (!busy)
          setLeaving(() => () => {
            replay.current = true;
            window.history.go(delta);
          });
        return;
      }
      replay.current = false;
      position.current = next;
      if (!sameDraft) setDirty(false);
      setError("");
      restoreLocation(catalog!);
    }
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [catalog, dirty, busy, entryId, locale]);

  function report(e: unknown) {
    if (e instanceof RequestError && e.status === 401) {
      setLogin(true);
      setError(
        catalog && !login ? t("Your session expired. Sign in to continue editing.") : t(message(e)),
      );
      return;
    }
    setError(t(message(e)));
  }
  async function refresh() {
    const data = await api<Catalog>(endpoint);
    setCatalog(data);
    restoreLocation(data);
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

  function guard(action: () => void) {
    if (dirty) setLeaving(() => action);
    else action();
  }
  function openCollection(next: Kind) {
    guard(() => {
      setDirty(false);
      navigate(next, null, locale);

      setError("");
    });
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
  function create(model: string) {
    void run(async () => {
      const id = await post<string>({ operation: "create", kind, model });
      await refresh();
      navigate(kind, id, locale);
    });
  }

  const collections = useMemo(() => indexCollections(catalog?.entries ?? []), [catalog?.entries]);
  const signIn = (
    <SignIn
      changeInterfaceLanguage={changeInterfaceLanguage}
      brand={brand}
      error={error}
      busy={busy}
      onSubmit={(password) =>
        void run(async () => {
          await post({ password }, "/api/cms/auth/password");
          await refresh();
          setLogin(false);
          setSession((value) => value + 1);
        })
      }
    />
  );
  if (login && !catalog) return signIn;
  if (!catalog)
    return (
      <main
        data-cms-theme={theme}
        lang={uiLanguage}
        className="cms-root flex min-h-dvh flex-col items-center justify-center gap-4 bg-background p-6 font-sans text-foreground antialiased"
      >
        {error ? (
          <StatePanel
            role="alert"
            media={<Brand brand={brand} />}
            title={t("Could not load your workspace")}
            description={error}
          >
            <Button onClick={() => void run(async () => void (await refresh()))}>
              {t("Retry")}
            </Button>
          </StatePanel>
        ) : (
          <StatePanel
            media={<Brand brand={brand} />}
            title={t("Loading workspace")}
            description={t(
              "Preparing your workspace and loading the pages and posts you can edit.",
            )}
          >
            <Spinner />
          </StatePanel>
        )}
      </main>
    );

  const site = catalog.site;
  const collection = collections[kind];
  const documents = Array.from(collection.values(), (document) => document.row);
  const postModels = Object.keys(site.posts ?? {});
  const entry = entryId ? (collection.get(entryId)?.row ?? null) : null;
  const countOf = (target: Kind) => collections[target].size;
  function display(row: Row) {
    const document = collections[row.kind].get(row.id)!;
    const translated = document.scopes.get(locale)?.title;
    const fallback = document.fallbackTitle;
    const path = document.scopes.get(site.defaultLocale)?.path || document.scopes.get(locale)?.path;
    let pageName;
    if (row.kind === "pages") {
      if (typeof pageNames === "function")
        pageName = pageNames({
          model: row.model,
          path: path ?? undefined,
          locale: entryId ? locale : uiLanguage,
        });
      if (!pageName) {
        if (site.hostPages?.includes(row.model)) pageName = label(row.model);
        else if (path === "/") pageName = t("Home");
        else if (pageNames === "path" && path)
          pageName = path.split("/").filter(Boolean).map(label).join(" / ");
      }
    }
    return {
      pageName,
      text:
        pageName ||
        translated ||
        fallback ||
        t("Untitled {{model}}", { model: label(row.model).toLowerCase() }),
      translated: Boolean(translated),
    };
  }
  return (
    <>
      {login && signIn}
      <main
        data-cms-theme={theme}
        lang={uiLanguage}
        hidden={login}
        className="cms-root cms-workspace grid h-dvh grid-rows-[auto_minmax(0,1fr)] overflow-hidden bg-background font-sans text-sm text-foreground antialiased md:grid-cols-[248px_minmax(0,1fr)] md:grid-rows-[minmax(0,1fr)] md:bg-muted"
      >
        <aside className="flex max-h-[50dvh] min-w-0 flex-wrap items-center gap-3 overflow-y-auto border-b bg-muted/40 px-3 py-2 md:max-h-none md:flex-col md:flex-nowrap md:items-stretch md:gap-6 md:border-b-0 md:bg-transparent md:py-5">
          <div className="flex min-w-0 max-w-full items-center gap-2 px-2">
            <span aria-hidden="true" className="shrink-0">
              <Brand brand={brand} />
            </span>
            <span className="truncate font-medium">{brand?.name ?? "7Ovr"}</span>
          </div>
          <div className="flex-1 md:hidden">
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button disabled={busy} variant="ghost" aria-label={t("Choose collection")} />
                }
              >
                {t(label(kind))}
                <ChevronDownIcon />
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuGroup>
                  <DropdownMenuLabel>{t("Collections")}</DropdownMenuLabel>
                  {kinds
                    .filter((k) => Object.keys(site[k] ?? {}).length)
                    .map((k) => (
                      <DropdownMenuItem key={k} onClick={() => openCollection(k)}>
                        {t(label(k))}
                      </DropdownMenuItem>
                    ))}
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <nav
            aria-label={t("Collections")}
            className="hidden min-w-0 flex-1 flex-wrap gap-1 md:flex md:flex-col"
          >
            <p className="hidden px-2 pb-1 text-xs font-medium text-muted-foreground md:block">
              {t("Collections")}
            </p>
            {kinds
              .filter((k) => Object.keys(site[k] ?? {}).length)
              .map((k) => {
                const Icon = kindIcons[k];
                return (
                  <div key={k}>
                    <div
                      data-active={k === kind || undefined}
                      className="flex items-center border-l-2 border-transparent data-active:border-l-foreground data-active:bg-foreground/10"
                    >
                      <Button
                        variant="ghost"
                        disabled={busy}
                        aria-current={k === kind ? "page" : undefined}
                        onClick={() => openCollection(k)}
                        className="min-w-0 flex-1 justify-start gap-2.5 text-muted-foreground aria-[current=page]:font-semibold aria-[current=page]:text-foreground"
                      >
                        <Icon aria-hidden="true" />
                        {t(label(k))}
                        {k !== "pages" && (
                          <span
                            aria-hidden="true"
                            className="ml-auto hidden text-xs text-muted-foreground tabular-nums md:inline"
                          >
                            {countOf(k)}
                          </span>
                        )}
                      </Button>

                      {k === "pages" && (
                        <Button
                          size="icon-sm"
                          className="mr-1 shrink-0 hover:bg-transparent aria-expanded:bg-transparent dark:hover:bg-transparent"
                          variant="ghost"
                          disabled={busy}
                          aria-label={pagesExpanded ? t("Collapse pages") : t("Expand pages")}
                          aria-expanded={pagesExpanded}
                          aria-controls="cms-page-links"
                          onClick={() => setPagesExpanded(!pagesExpanded)}
                        >
                          <ChevronDownIcon className={pagesExpanded ? undefined : "-rotate-90"} />
                        </Button>
                      )}
                    </div>
                    {k === "pages" && (
                      <ul
                        id="cms-page-links"
                        hidden={!pagesExpanded}
                        className="mt-1 ml-4 grid gap-1 border-l pl-2"
                      >
                        {Array.from(collections.pages.values(), ({ row }) => (
                          <li key={row.id} className="min-w-0">
                            <Button
                              variant={entryId === row.id ? "secondary" : "ghost"}
                              size="sm"
                              disabled={busy}
                              aria-current={entryId === row.id ? "page" : undefined}
                              className="w-full justify-start"
                              onClick={() => {
                                if (entryId !== row.id)
                                  guard(() => {
                                    setDirty(false);
                                    navigate("pages", row.id, locale);
                                  });
                              }}
                            >
                              <span className="truncate">{display(row).text}</span>
                            </Button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
          </nav>
        </aside>
        <section
          data-collection-view={entry ? undefined : ""}
          aria-label={t(label(kind))}
          className="flex min-h-0 min-w-0 flex-col overflow-y-auto bg-background focus:outline-none data-collection-view:select-none md:mt-2 md:border-t md:border-l"
        >
          <header className="sticky top-0 z-30 flex h-12 shrink-0 items-center gap-1.5 border-b bg-background px-4 text-muted-foreground select-none">
            {entry && (
              <Breadcrumb aria-label={t("Breadcrumb")} className="min-w-0 overflow-hidden">
                <BreadcrumbList className="flex-nowrap">
                  <BreadcrumbItem>
                    <BreadcrumbLink
                      render={<button type="button" disabled={busy} />}
                      onClick={() => openCollection(kind)}
                    >
                      {t(label(kind))}
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem className="min-w-0">
                    <BreadcrumbPage className="truncate">{display(entry).text}</BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
            )}
            <Popover>
              <PopoverTrigger
                aria-label={t("Account settings")}
                className="ml-auto"
                render={<Button variant="ghost" size="icon" />}
              >
                <Avatar aria-hidden="true">
                  <AvatarFallback>
                    <UserRoundIcon />
                  </AvatarFallback>
                </Avatar>
              </PopoverTrigger>
              <PopoverContent
                align="end"
                aria-label={t("Account settings")}
                className="w-84 max-w-[calc(100vw-1rem)] p-3 [&_[data-slot=preference-label]]:text-[0.8125rem] [&_[data-slot=preference-label]]:font-normal"
              >
                <Preferences onChange={changeInterfaceLanguage} />
                <Separator />
                <Button
                  variant="destructive"
                  size="sm"
                  className="border-destructive/50"
                  aria-label={t("Sign out")}
                  title={t("Sign out")}
                  disabled={busy}
                  onClick={() =>
                    guard(
                      () =>
                        void run(async () => {
                          await post({}, "/api/cms/auth/sign-out");
                          setCatalog(null);
                          setLogin(true);
                          navigate(kind, null, locale, "content", true);
                          setDirty(false);
                        }),
                    )
                  }
                >
                  <LogOutIcon aria-hidden="true" />
                  {t("Sign out")}
                </Button>
              </PopoverContent>
            </Popover>
          </header>
          {error && (
            <div className="px-4 pt-4 md:px-8">
              <StatePanel
                role="alert"
                title={t("Could not complete this action")}
                description={error}
              >
                <Button size="sm" variant="ghost" onClick={() => setError("")}>
                  {t("Dismiss")}
                </Button>
              </StatePanel>
            </div>
          )}
          {entry ? (
            <DocumentEditor
              view={view}
              setView={(tab) => navigate(kind, entry.id, locale, tab)}
              pageName={display(entry).pageName}
              key={entry.id}
              session={session}
              previewPath={preview}
              row={entry}
              scopes={collection.get(entry.id)!.scopes}
              site={site}
              locale={locale}
              busy={busy || login}
              setBusy={setBusy}
              setDirty={setDirty}
              changeLocale={(next) =>
                guard(() => {
                  setDirty(false);
                  navigate(kind, entry.id, next, view);
                })
              }
              guard={guard}
              report={report}
              clearError={() => setError("")}
              refresh={refresh}
            />
          ) : (
            <CollectionTable
              key={kind}
              busy={busy}
              onDelete={(id) =>
                void run(async () => {
                  const result = await post<{ refreshPending: boolean }>({
                    operation: kind === "pages" ? "deletePage" : "deletePost",
                    entryId: id,
                  });
                  await refresh();
                  if (result.refreshPending)
                    setError(
                      t(
                        kind === "pages"
                          ? "Page deleted. The site cache could not be refreshed."
                          : "Post deleted. The site cache could not be refreshed.",
                      ),
                    );
                })
              }
              list={list}
              onChange={changeList}
              kind={kind}
              locale={locale}
              data={documents.map((row) => {
                const title = display(row);
                const scopes = collection.get(row.id)!.scopes;
                const languages = site.locales.filter((code) => scopes.get(code)?.revision);
                const publication = publicationSummary(scopes, languages);
                const path = scopes.get(locale)?.path;
                return {
                  id: row.id,
                  title: title.text,
                  translated: title.translated,
                  path:
                    path && !(row.kind === "pages" && site.hostPages?.includes(row.model))
                      ? publicUrl(site, locale, path, "")
                      : "",
                  model: label(row.model),
                  languages: languages.map((code) => ({
                    code,
                    name: languageLabel(code, uiLanguage),
                  })),
                  publicationStatus: publication.label,
                  publication: t(publication.label, {
                    live: publication.live,
                    total: publication.total,
                  }),
                };
              })}
              onOpen={(id) => {
                navigate(kind, id, locale);
              }}
            >
              {kind === "posts" &&
                (postModels.length > 1 ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger render={<Button disabled={busy} />}>
                      <PlusIcon />
                      {t("Create Post")}
                      <ChevronDownIcon />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuGroup>
                        <DropdownMenuLabel>{t("Post type")}</DropdownMenuLabel>
                        {postModels.map((model) => (
                          <DropdownMenuItem key={model} onClick={() => create(model)}>
                            {label(model)}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuGroup>
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  <Button
                    disabled={busy || !postModels.length}
                    onClick={() => create(postModels[0])}
                  >
                    {busy ? <Spinner /> : <PlusIcon />}
                    {t("Create Post")}
                  </Button>
                ))}
            </CollectionTable>
          )}
        </section>
        <DiscardDialog
          open={leaving !== null}
          onKeepEditing={() => setLeaving(null)}
          onDiscard={() => {
            const action = leaving;
            setLeaving(null);
            action?.();
          }}
        />
      </main>
    </>
  );
}
