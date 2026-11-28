import type { SiteConfig } from "./schema.js";

export interface PublishedRoute {
  readonly entryId: string;
  readonly locale: string;
  /** Locale-relative pathname, including any collection base. */
  readonly path: string;
}

function pathname(input: string): string {
  if (input === "/") return "/";
  if (!input.startsWith("/")) throw new Error("Expected absolute pathname");
  const segments = input.slice(1).replace(/\/$/, "").split("/");
  return (
    "/" +
    segments
      .map((segment) => {
        const value = decodeURIComponent(segment).normalize("NFC");
        if (
          !value ||
          value === "." ||
          value === ".." ||
          /[/\\?#\s]/u.test(value) ||
          [...value].some((char) => char.charCodeAt(0) < 32)
        )
          throw new Error("Invalid path segment");
        return encodeURIComponent(value);
      })
      .join("/")
  );
}

export function createRouteIndex(config: SiteConfig, published: readonly PublishedRoute[]) {
  const locales = new Set(config.locales);
  const reserved = [
    "/admin",
    "/api",
    "/_next",
    "/sitemap.xml",
    "/robots.txt",
    ...(config.reservedPaths ?? []),
  ].map(pathname);
  function isReserved(path: string) {
    return reserved.some((base) => base === "/" || path === base || path.startsWith(base + "/"));
  }
  for (const locale of locales) {
    if (isReserved("/" + locale)) throw new Error("Reserved locale prefix: " + locale);
  }
  const paths = new Map<string, PublishedRoute>();
  const translations = new Map<string, Set<string>>();
  for (const route of published) {
    if (!locales.has(route.locale)) continue;
    const suffix = pathname(route.path);
    const prefixed = config.prefixDefaultLocale || route.locale !== config.defaultLocale;
    if (
      !prefixed &&
      config.locales.some((code) => code.toLowerCase() === suffix.split("/")[1]?.toLowerCase())
    )
      throw new Error("Path collides with locale prefix: " + suffix);
    const path = prefixed ? "/" + route.locale + (suffix === "/" ? "" : suffix) : suffix;
    if (isReserved(path) || paths.has(path)) throw new Error("Public path collision: " + path);
    const languages = translations.get(route.entryId) ?? new Set<string>();
    if (languages.has(route.locale))
      throw new Error("Duplicate published translation: " + route.entryId);
    languages.add(route.locale);
    translations.set(route.entryId, languages);
    paths.set(path, route);
  }
  return {
    paths: Array.from(paths.keys()),
    resolve(input: string) {
      const path = pathname(input);
      if (path === "/" && config.prefixDefaultLocale)
        return { status: 307, location: "/" + config.defaultLocale } as const;
      const [, first, ...rest] = path.split("/");
      const locale = config.locales.find((code) => code.toLowerCase() === first.toLowerCase());
      if (locale) {
        const suffix = rest.length ? "/" + rest.join("/") : "";
        const canonical =
          locale === config.defaultLocale && !config.prefixDefaultLocale
            ? suffix || "/"
            : "/" + locale + suffix;
        if (canonical !== path && paths.has(canonical))
          return { status: 308, location: canonical } as const;
      }
      const route = paths.get(path);
      if (!route) return { status: 404 } as const;
      if (input !== path) return { status: 308, location: path } as const;
      return { status: 200, route } as const;
    },
  };
}
