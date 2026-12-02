import { useRef, useState } from "react";
import {
  CheckIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  FileTextIcon,
  LinkIcon,
  SearchIcon,
  XIcon,
} from "lucide-react";
import { linkedEntryId } from "@/url";
import { useAdminLanguage } from "@/admin/i18n";
import { Button } from "@/admin/ui/button";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogClose,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/admin/ui/dialog";
import { ClearFieldButton } from "@/admin/clear-field-button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/admin/ui/input-group";

export interface LinkTarget {
  id: string;
  title: string;
  path: string;
}

export function LinkInput({
  id,
  value,
  targets,
  disabled,
  required,
  invalid,
  describedBy,
  onChange,
}: {
  id: string;
  value: string;
  targets: readonly LinkTarget[];
  disabled?: boolean;
  required?: boolean;
  invalid: boolean;
  describedBy?: string;
  onChange: (value: string | undefined) => void;
}) {
  const { t } = useAdminLanguage();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const searchInput = useRef<HTMLInputElement>(null);
  const urlInput = useRef<HTMLInputElement>(null);
  const selected = linkedEntryId(value);
  const term = search.trim().toLocaleLowerCase();
  const matches = targets.filter(({ title, path }) =>
    (title + " " + path).toLocaleLowerCase().includes(term),
  );
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) setSearch("");
      }}
    >
      <InputGroup>
        <InputGroupAddon>
          <LinkIcon aria-hidden="true" />
        </InputGroupAddon>
        <InputGroupInput
          ref={urlInput}
          className="min-w-0"
          id={id}
          disabled={disabled}
          readOnly={Boolean(selected)}
          inputMode="url"
          spellCheck={false}
          aria-required={required}
          aria-invalid={invalid}
          aria-describedby={describedBy}
          aria-errormessage={invalid ? id + "-error" : undefined}
          value={
            selected
              ? (targets.find((target) => target.id === selected)?.path ??
                t("Unavailable in this language"))
              : value
          }
          onChange={(event) => onChange(event.target.value)}
        />
        <InputGroupAddon align="inline-end" className="gap-1">
          {selected && (
            <InputGroupButton
              size="icon-xs"
              disabled={disabled}
              aria-label={t("Clear selection")}
              onClick={() => {
                onChange(undefined);
                urlInput.current?.focus();
              }}
            >
              <XIcon />
            </InputGroupButton>
          )}
          <DialogTrigger render={<InputGroupButton size="xs" disabled={disabled} />}>
            {t("Choose page or post")}
            <ChevronDownIcon aria-hidden="true" />
          </DialogTrigger>
        </InputGroupAddon>
      </InputGroup>
      <DialogContent
        initialFocus={searchInput}
        showCloseButton={false}
        className="max-h-[85dvh] grid-rows-[auto_auto_minmax(0,1fr)] gap-0 overflow-hidden p-0 sm:max-w-md"
      >
        <DialogHeader className="relative gap-1 border-b p-4 pr-12">
          <DialogTitle>{t("Choose page or post")}</DialogTitle>
          <DialogDescription>
            {t("Choose a published destination for this language.")}
          </DialogDescription>
          <DialogClose
            aria-label={t("Close")}
            render={
              <Button
                type="button"
                size="icon-sm"
                variant="ghost"
                className="absolute top-2 right-2 text-muted-foreground"
              />
            }
          >
            <ChevronUpIcon aria-hidden="true" />
          </DialogClose>
        </DialogHeader>
        <div className="p-3">
          <InputGroup>
            <InputGroupAddon>
              <SearchIcon aria-hidden="true" />
            </InputGroupAddon>
            <InputGroupInput
              ref={searchInput}
              type="search"
              className="min-w-0 pr-8 [&::-webkit-search-cancel-button]:appearance-none"
              aria-label={t("Search pages and posts")}
              placeholder={t("Search pages and posts")}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            {search && (
              <ClearFieldButton
                field={t("Search pages and posts")}
                className="right-0"
                onClick={() => {
                  setSearch("");
                  searchInput.current?.focus();
                }}
              />
            )}
          </InputGroup>
        </div>
        <div className="grid max-h-[50dvh] gap-0.5 overflow-y-auto px-2 pb-2">
          {matches.map((target) => (
            <Button
              type="button"
              className="h-auto justify-start gap-3 px-2 py-2 text-left"
              aria-pressed={target.id === selected}
              variant={target.id === selected ? "secondary" : "ghost"}
              key={target.id}
              onClick={() => {
                onChange("entry:" + target.id);
                setOpen(false);
              }}
            >
              <FileTextIcon aria-hidden="true" className="text-muted-foreground" />
              <span className="grid min-w-0 flex-1">
                <span className="truncate">{target.title}</span>
                <span className="truncate font-mono text-xs font-normal text-muted-foreground">
                  {target.path}
                </span>
              </span>
              {target.id === selected && <CheckIcon aria-hidden="true" />}
            </Button>
          ))}
          {!matches.length && (
            <p role="status" className="px-2 py-5 text-center text-sm text-muted-foreground">
              {t("No matching destinations")}
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
