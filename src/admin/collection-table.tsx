"use client";
import { cn } from "cn";
import { useState, type ReactNode } from "react";
import {
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  useReactTable,
  type ColumnDef,
} from "@tanstack/react-table";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationPrevious,
  PaginationNext,
} from "@/admin/ui/pagination";
import {
  ChevronUpIcon,
  ChevronDownIcon,
  ChevronsUpDownIcon,
  SearchIcon,
  FileTextIcon,
  NewspaperIcon,
} from "lucide-react";
import { Button } from "@/admin/ui/button";
import { useAdminLanguage } from "@/admin/i18n";
import { label, languageName, type Kind } from "@/admin/client";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/admin/ui/table";

import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/admin/ui/empty";

import { InputGroup, InputGroupAddon, InputGroupInput } from "@/admin/ui/input-group";

import { Badge } from "@/admin/ui/badge";
import { StatusBadge } from "@/admin/status-badge";
import type { publicationSummary } from "@/admin/collection-index";
interface DocumentItem {
  id: string;
  title: string;
  translated: boolean;
  path: string;
  model: string;
  publication: string;
  publicationStatus: ReturnType<typeof publicationSummary>["label"];
  languages: { code: string; name: string }[];
}
function languageHue(code: string) {
  const [language] = code.toLowerCase().split("-");
  if (language === "en") return 216;
  if (language === "pl") return 271;
  let hash = 0;
  for (const character of code.toLowerCase()) hash = (hash * 31 + character.charCodeAt(0)) % 360;
  return 215 + ((hash * 47) % 65);
}
const columns: ColumnDef<DocumentItem>[] = [
  { accessorKey: "title" },
  { accessorKey: "model" },
  { accessorKey: "path" },
  {
    id: "languages",
    accessorFn: (item) =>
      item.languages.map(({ name, code }) => name + " (" + code + ")").join(", "),
  },
  { accessorKey: "publication" },
];
export function CollectionTable({
  data,
  kind,
  locale,
  onOpen,
  children,
}: {
  data: DocumentItem[];
  kind: Kind;
  locale: string;
  onOpen: (id: string) => void;
  children: ReactNode;
}) {
  const { t, uiLanguage } = useAdminLanguage();
  const [search, setSearch] = useState("");
  const table = useReactTable({
    data,
    columns,
    getRowId: (row) => row.id,
    state: { globalFilter: search.trim() },
    globalFilterFn: "includesString",
    enableMultiSort: false,
    initialState: {
      columnVisibility: { model: false, path: kind === "pages" },
      pagination: { pageIndex: 0, pageSize: 10 },
    },
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });
  return (
    <div
      className={cn(
        "mx-auto flex w-full min-w-0 flex-col gap-4 px-4 py-6 md:px-8 md:py-8",
        kind === "pages" ? "max-w-4xl" : "max-w-3xl",
      )}
    >
      <h1 className="text-document-title">{t(label(kind))}</h1>
      <div className="flex items-center justify-between gap-3">
        <InputGroup className="min-w-0 max-w-xs flex-1 bg-background">
          <InputGroupAddon>
            <SearchIcon aria-hidden="true" />
          </InputGroupAddon>
          <InputGroupInput
            className="select-text"
            type="search"
            aria-label={t("Search documents")}
            placeholder={t("Search...")}
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              table.setPageIndex(0);
            }}
          />
        </InputGroup>
        {children}
      </div>
      {table.getRowModel().rows.length ? (
        <div className="min-w-0 border-y">
          <Table className="[&_td]:px-3 [&_td]:py-3 [&_th]:px-3">
            <colgroup>
              <col className={kind === "pages" ? "w-2/5" : "w-1/2"} />
              {kind === "pages" && <col className="w-1/5" />}
              <col className="w-1/4" />
              <col />
            </colgroup>
            <TableHeader className="bg-muted [&_th]:font-semibold [&_tr]:border-foreground/25">
              <TableRow>
                {table.getFlatHeaders().map(({ column }) => {
                  const direction = column.getIsSorted();
                  const Icon =
                    direction === "asc"
                      ? ChevronUpIcon
                      : direction === "desc"
                        ? ChevronDownIcon
                        : ChevronsUpDownIcon;
                  return (
                    <TableHead
                      key={column.id}
                      className={column.id === "publication" ? "text-right" : undefined}
                      scope="col"
                      aria-sort={
                        direction === "asc"
                          ? "ascending"
                          : direction === "desc"
                            ? "descending"
                            : undefined
                      }
                    >
                      <Button
                        variant="ghost"
                        size="sm"
                        className="px-0 font-semibold"
                        onClick={column.getToggleSortingHandler()}
                      >
                        {t(label(column.id))}
                        <Icon aria-hidden="true" />
                      </Button>
                    </TableHead>
                  );
                })}
              </TableRow>
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows.map(({ original: row }) => {
                return (
                  <TableRow
                    key={row.id}
                    className="cursor-pointer odd:bg-muted/30 hover:bg-muted/60"
                    onClick={() => onOpen(row.id)}
                  >
                    <TableCell className="whitespace-normal">
                      <Button
                        variant="link"
                        className="h-auto max-w-full px-0 text-left font-medium wrap-anywhere whitespace-normal text-foreground"
                        onClick={(event) => {
                          event.stopPropagation();
                          onOpen(row.id);
                        }}
                      >
                        {row.title}
                      </Button>
                      {!row.translated && (
                        <Badge
                          variant="secondary"
                          className="ml-2 font-normal text-muted-foreground"
                        >
                          {t("No title in {{language}}", {
                            language: languageName(locale, uiLanguage),
                          })}
                        </Badge>
                      )}
                    </TableCell>
                    {kind === "pages" && (
                      <TableCell className="font-mono text-muted-foreground whitespace-normal wrap-anywhere">
                        {row.path || "-"}
                      </TableCell>
                    )}
                    <TableCell>
                      {row.languages.length ? (
                        <div className="flex flex-wrap gap-1">
                          {row.languages.map(({ code, name }) => (
                            <Badge key={code} variant="secondary" className="gap-1.5">
                              <span
                                aria-hidden="true"
                                className="size-1.5 shrink-0"
                                style={{
                                  backgroundColor: `hsl(${languageHue(code)} 92% 52%)`,
                                  borderRadius: "50%",
                                }}
                              />
                              {name}
                            </Badge>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">{t("Not started")}</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <StatusBadge status={row.publicationStatus}>{row.publication}</StatusBadge>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      ) : (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              {search ? <SearchIcon /> : kind === "pages" ? <FileTextIcon /> : <NewspaperIcon />}
            </EmptyMedia>
            <EmptyTitle>
              {search
                ? t("No matching documents")
                : kind === "pages"
                  ? t("No pages yet")
                  : t("No posts yet")}
            </EmptyTitle>
            <EmptyDescription>
              {search
                ? t("Try a different search term.")
                : t("Create the first one to start editing.")}
            </EmptyDescription>
          </EmptyHeader>
          {search && (
            <EmptyContent>
              <Button onClick={() => setSearch("")}>{t("Clear search")}</Button>
            </EmptyContent>
          )}
        </Empty>
      )}
      {table.getPageCount() > 1 && (
        <Pagination aria-label={t("Pagination")} className="justify-end">
          <PaginationContent className="gap-3">
            <PaginationItem>
              <PaginationPrevious
                aria-label={t("Previous")}
                text={t("Previous")}
                disabled={!table.getCanPreviousPage()}
                onClick={() => table.previousPage()}
              />
            </PaginationItem>
            <PaginationItem
              aria-live="polite"
              className="text-xs text-muted-foreground tabular-nums"
            >
              {t("Page {{page}} of {{total}}", {
                page: table.getState().pagination.pageIndex + 1,
                total: table.getPageCount(),
              })}
            </PaginationItem>
            <PaginationItem>
              <PaginationNext
                aria-label={t("Next")}
                text={t("Next")}
                disabled={!table.getCanNextPage()}
                onClick={() => table.nextPage()}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </div>
  );
}
