import { useAdminLanguage } from "@/admin/i18n";
import { StatePanel } from "@/admin/state-panel";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ImageIcon, ImageUpIcon, Trash2Icon } from "lucide-react";
import { Button } from "@/admin/ui/button";
import { Checkbox } from "@/admin/ui/checkbox";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/admin/ui/field";
import { Input } from "@/admin/ui/input";
import { Label } from "@/admin/ui/label";
import { Skeleton } from "@/admin/ui/skeleton";
import { Spinner } from "@/admin/ui/spinner";
import { Textarea } from "@/admin/ui/textarea";
import { api, endpoint, fieldLabel } from "@/admin/client";
import type { Field as FieldDefinition, ImageValue } from "@/schema";

export type FieldValue = string | number | ImageValue | undefined;

export function fieldId(name: string) {
  return "cms-field-" + name;
}

const longText = /body|summary|description|intro|content|excerpt|text|bio/i;

interface FieldShellProps {
  name: string;
  title?: string;
  required?: boolean;
  error?: string;
  description?: ReactNode;
  labelEnd?: ReactNode;
  descriptionEnd?: ReactNode;
  children: ReactNode;
}

export function FieldShell({
  name,
  title,
  required,
  error,
  description,
  labelEnd,
  descriptionEnd,
  children,
}: FieldShellProps) {
  const { t } = useAdminLanguage();
  return (
    <Field data-invalid={error ? true : undefined}>
      <div className="flex items-center justify-between gap-3">
        <FieldLabel htmlFor={fieldId(name)} className="gap-1 text-xs">
          {title ?? t(fieldLabel(name))}
          {required && (
            <span aria-hidden="true" className="text-destructive">
              *
            </span>
          )}
        </FieldLabel>
        {labelEnd}
      </div>
      {children}
      {(description || descriptionEnd) && (
        <div className="flex items-start justify-between gap-3">
          {description && (
            <FieldDescription id={fieldId(name) + "-help"}>{description}</FieldDescription>
          )}
          {descriptionEnd}
        </div>
      )}
      {error && <FieldError id={fieldId(name) + "-error"}>{t(error)}</FieldError>}
    </Field>
  );
}

interface TextInputProps {
  name: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
  required?: boolean;
  invalid?: boolean;
  placeholder?: string;
  described?: boolean;
}

export function TextInput({
  name,
  value,
  onChange,
  multiline,
  required,
  invalid,
  placeholder,
  described,
}: TextInputProps) {
  const shared = {
    id: fieldId(name),
    value,
    placeholder,
    "aria-required": required || undefined,
    "aria-invalid": invalid || undefined,
    "aria-describedby": described ? fieldId(name) + "-help" : undefined,
    "aria-errormessage": invalid ? fieldId(name) + "-error" : undefined,
  };
  return multiline ? (
    <Textarea {...shared} rows={3} onChange={(event) => onChange(event.target.value)} />
  ) : (
    <Input {...shared} onChange={(event) => onChange(event.target.value)} />
  );
}

export function ImagePreview({ image, className }: { image: ImageValue; className?: string }) {
  const { t } = useAdminLanguage();
  const [source, setSource] = useState("");
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    setSource("");
    setFailed(false);
    api<{ url: string }>(endpoint + "?view=media&id=" + encodeURIComponent(image.id))
      .then((media) => {
        if (active) setSource(media.url);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [image.id]);
  if (failed)
    return (
      <StatePanel
        title={t("Image unavailable")}
        description={t("The image could not be loaded.")}
      />
    );
  if (!source) return <Skeleton className="h-32 w-full max-w-xs" />;
  return (
    <img
      className={className ?? "max-h-60 max-w-full rounded-md object-contain"}
      src={source}
      onError={() => setFailed(true)}
      alt={image.decorative ? "" : image.alt}
    />
  );
}

interface ImageFieldProps {
  name: string;
  title?: string;
  help?: string;
  image: ImageValue | null;
  required?: boolean;
  error?: string;
  uploading: boolean;
  onUpload: (file: File) => void;
  onChange: (value: ImageValue | undefined) => void;
}

function ImageField({
  name,
  image,
  title,
  help,
  required,
  error,
  uploading,
  onUpload,
  onChange,
}: ImageFieldProps) {
  const { t } = useAdminLanguage();
  const picker = useRef<HTMLInputElement>(null);
  const altId = fieldId(name) + "-alt";
  return (
    <FieldShell
      name={name}
      required={required}
      error={error}
      title={title}
      description={help ?? t("PNG, WebP, or JPEG.")}
    >
      <Input
        ref={picker}
        id={fieldId(name)}
        disabled={uploading}
        aria-describedby={fieldId(name) + "-help"}
        type="file"
        className="sr-only"
        accept="image/png,image/webp,image/jpeg"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) onUpload(file);
        }}
      />
      {image ? (
        <div className="grid gap-4 rounded-lg border p-3 sm:grid-cols-[160px_minmax(0,1fr)]">
          <ImagePreview image={image} className="max-h-40 w-full self-start object-contain" />
          <div className="flex flex-col gap-3">
            <Field>
              <FieldLabel htmlFor={altId}>{t("Alt text")}</FieldLabel>
              <Input
                id={altId}
                value={image.alt}
                disabled={image.decorative}
                placeholder={t("Describe the image for people who cannot see it")}
                aria-invalid={error ? true : undefined}
                onChange={(event) => onChange({ ...image, alt: event.target.value })}
              />
            </Field>
            <div className="flex items-center gap-2">
              <Checkbox
                id={altId + "-decorative"}
                checked={image.decorative ?? false}
                onCheckedChange={(checked) => onChange({ ...image, decorative: checked === true })}
              />
              <Label htmlFor={altId + "-decorative"} className="font-normal">
                {t("Decorative image")}
              </Label>
            </div>
            <div className="mt-auto flex flex-wrap gap-2">
              <Button size="sm" disabled={uploading} onClick={() => picker.current?.click()}>
                {uploading ? <Spinner /> : <ImageUpIcon />}
                {t("Replace")}
              </Button>
              <Button variant="destructive" size="sm" onClick={() => onChange(undefined)}>
                <Trash2Icon />
                {t("Remove")}
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <Button disabled={uploading} onClick={() => picker.current?.click()} className="w-fit">
          {uploading ? <Spinner /> : <ImageIcon className="size-5" />}
          <span>{uploading ? t("Uploading…") : t("Upload image")}</span>
        </Button>
      )}
    </FieldShell>
  );
}

interface ContentFieldProps {
  name: string;
  field: FieldDefinition;
  loading?: boolean;
  value: FieldValue;
  error?: string;
  uploading: boolean;
  onUpload: (file: File) => void;
  onChange: (value: FieldValue) => void;
}

export function ContentField({
  name,
  field,
  loading,
  value,
  error,
  uploading,
  onUpload,
  onChange,
}: ContentFieldProps) {
  if (loading && field.type === "image")
    return (
      <FieldShell
        name={name}
        title={field.label}
        required={field.required}
        description={field.help}
      >
        <Skeleton className="h-24 w-full" />
      </FieldShell>
    );
  if (field.type === "image")
    return (
      <ImageField
        name={name}
        title={field.label}
        help={field.help}
        image={typeof value === "object" ? value : null}
        required={field.required}
        error={error}
        uploading={uploading}
        onUpload={onUpload}
        onChange={onChange}
      />
    );
  return (
    <FieldShell
      name={name}
      title={field.label}
      description={field.help}
      required={field.required}
      error={error}
    >
      {field.type === "number" ? (
        <Input
          id={fieldId(name)}
          aria-describedby={field.help ? fieldId(name) + "-help" : undefined}
          type="number"
          step="any"
          aria-required={field.required || undefined}
          aria-invalid={error ? true : undefined}
          value={typeof value === "number" ? value : ""}
          onChange={(event) =>
            onChange(event.target.value === "" ? undefined : event.target.valueAsNumber)
          }
        />
      ) : (
        <TextInput
          name={name}
          value={typeof value === "string" ? value : ""}
          described={Boolean(field.help)}
          multiline={field.multiline ?? longText.test(name)}
          required={field.required}
          invalid={Boolean(error)}
          onChange={onChange}
        />
      )}
    </FieldShell>
  );
}
