import { useState } from "react";
import { LinkIcon } from "lucide-react";
import { linkedEntryId } from "@/url";
import { useAdminLanguage } from "@/admin/i18n";
import { Button } from "@/admin/ui/button";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/admin/ui/dialog";
import { Input } from "@/admin/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/admin/ui/input-group";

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
  const selected = linkedEntryId(value);
  const term = search.trim().toLocaleLowerCase();
  const matches = targets.filter(({ title, path }) =>
    (title + " " + path).toLocaleLowerCase().includes(term),
  );
  return (
    <div className="flex flex-col items-start gap-2">
      <InputGroup>
        <InputGroupAddon>
          <LinkIcon aria-hidden="true" />
        </InputGroupAddon>
        <InputGroupInput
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
      </InputGroup>
      <div className="flex gap-2">
        <Dialog
          open={open}
          onOpenChange={(next) => {
            setOpen(next);
            if (next) setSearch("");
          }}
        >
          <DialogTrigger
            render={<Button type="button" size="sm" variant="secondary" disabled={disabled} />}
          >
            {t("Choose page or post")}
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t("Choose page or post")}</DialogTitle>
              <DialogDescription>
                {t("Choose a published destination for this language.")}
              </DialogDescription>
            </DialogHeader>
            <Input
              type="search"
              aria-label={t("Search pages and posts")}
              placeholder={t("Search pages and posts")}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <div className="grid max-h-[50dvh] overflow-y-auto">
              {matches.map((target) => (
                <Button
                  type="button"
                  className="h-auto justify-between gap-3 py-2 text-left whitespace-normal"
                  variant={target.id === selected ? "secondary" : "ghost"}
                  key={target.id}
                  onClick={() => {
                    onChange("entry:" + target.id);
                    setOpen(false);
                  }}
                >
                  {target.title}
                  <span className="break-all font-mono text-xs text-muted-foreground">
                    {target.path}
                  </span>
                </Button>
              ))}
              {!matches.length && <p role="status">{t("No matching destinations")}</p>}
            </div>
          </DialogContent>
        </Dialog>
        {selected && (
          <Button
            disabled={disabled}
            size="sm"
            variant="ghost"
            type="button"
            onClick={() => onChange(undefined)}
          >
            {t("Clear selection")}
          </Button>
        )}
      </div>
    </div>
  );
}
