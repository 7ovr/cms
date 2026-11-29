export interface Field {
  readonly type: "text" | "number" | "image";
  readonly label?: string;
  readonly help?: string;
  readonly multiline?: boolean;
  readonly section?: string;
  readonly localized?: boolean;
  readonly required?: boolean;
}

export type Fields = Readonly<Record<string, Field>>;

export interface SiteConfig {
  readonly locales: readonly string[];
  readonly defaultLocale: string;
  readonly prefixDefaultLocale?: boolean;
  readonly reservedPaths?: readonly string[];
  readonly pages?: Readonly<Record<string, Fields>>;
  readonly hostPages?: readonly string[];
  readonly posts?: Readonly<Record<string, Fields>>;
}

export interface ImageValue {
  id: string;
  alt: string;
  decorative?: boolean;
}

type FieldValue<F extends Field> = { number: number; image: ImageValue; text: string }[F["type"]];
export type ContentValues<F extends Fields> = {
  [K in keyof F as F[K]["required"] extends true ? K : never]: FieldValue<F[K]>;
} & {
  [K in keyof F as F[K]["required"] extends true ? never : K]?: FieldValue<F[K]>;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null)
  );
}

export function defineConfig<const C extends SiteConfig>(config: C): C {
  if (!Array.isArray(config.locales) || !config.locales.length)
    throw new Error("Configure at least one locale");
  const seen = new Set<string>();
  for (const locale of config.locales) {
    if (
      typeof locale !== "string" ||
      Intl.getCanonicalLocales(locale)[0] !== locale ||
      seen.has(locale)
    )
      throw new Error("Expected a unique canonical locale: " + locale);
    seen.add(locale);
  }
  if (!seen.has(config.defaultLocale)) throw new Error("Default locale must be configured");
  if (config.prefixDefaultLocale !== undefined && typeof config.prefixDefaultLocale !== "boolean")
    throw new TypeError("prefixDefaultLocale must be boolean");
  if (
    config.hostPages &&
    (!Array.isArray(config.hostPages) ||
      config.hostPages.some((name) => !Object.hasOwn(config.pages ?? {}, name)))
  )
    throw new Error("Unknown host page");
  for (const group of [config.pages, config.posts]) {
    if (group === undefined) continue;
    if (!isRecord(group)) throw new TypeError("Expected content definitions");
    for (const [key, fields] of Object.entries(group)) {
      if (!key || !isRecord(fields)) throw new TypeError("Invalid content definition: " + key);
      for (const [name, field] of Object.entries(fields)) {
        if (
          !name ||
          !isRecord(field) ||
          !["text", "number", "image"].includes(field.type as string)
        )
          throw new TypeError("Invalid field: " + name);
        if (
          field.section !== undefined &&
          (typeof field.section !== "string" ||
            !field.section.trim() ||
            field.section.trim() !== field.section)
        )
          throw new TypeError("Invalid section on " + name);
        for (const option of ["label", "help"]) {
          if (
            field[option] !== undefined &&
            (typeof field[option] !== "string" || !field[option].trim())
          )
            throw new TypeError("Invalid " + option + " on " + name);
        }
        if (field.multiline && field.type !== "text")
          throw new TypeError("Invalid multiline on " + name);
        for (const option of ["localized", "required", "multiline"]) {
          if (field[option] !== undefined && typeof field[option] !== "boolean")
            throw new TypeError("Invalid " + option + " on " + name);
        }
      }
    }
  }
  return config;
}

export function validateContent(
  fields: Fields,
  scope: "shared" | "localized",
  values: unknown,
  mode: "draft" | "publish",
): void {
  validateFields(fields, scope, values, mode);
}

export function validatePublishedFields(fields: Fields, values: unknown): void {
  validateFields(fields, "combined", values, "publish");
}

function validateFields(
  fields: Fields,
  scope: "shared" | "localized" | "combined",
  values: unknown,
  mode: "draft" | "publish",
): void {
  if (!isRecord(values)) throw new TypeError("Expected content object");
  for (const [key, value] of Object.entries(values)) {
    if (!Object.hasOwn(fields, key)) {
      if (scope === "combined") continue;
      throw new Error("Unknown field: " + key);
    }
    const field = fields[key];
    if (scope !== "combined" && Boolean(field.localized) !== (scope === "localized"))
      throw new Error("Wrong scope: " + key);
    if (field.type === "image") {
      if (
        !isRecord(value) ||
        typeof value.id !== "string" ||
        !/^[a-f\d]{8}(-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(value.id) ||
        typeof value.alt !== "string" ||
        (value.decorative !== undefined && typeof value.decorative !== "boolean")
      )
        throw new TypeError("Invalid image: " + key);
      if (mode === "publish" && !value.alt.trim() && !value.decorative)
        throw new Error("Missing image alt text: " + key);
    } else if (field.type === "number" ? !Number.isFinite(value) : typeof value !== "string")
      throw new TypeError("Invalid value: " + key);
  }
  if (mode === "publish") {
    for (const [key, field] of Object.entries(fields)) {
      if (
        !field.required ||
        (scope !== "combined" && Boolean(field.localized) !== (scope === "localized"))
      )
        continue;
      const value = values[key];
      if (!Object.hasOwn(values, key) || (typeof value === "string" && !value.trim()))
        throw new Error("Missing required field: " + key);
    }
  }
}
