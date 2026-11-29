import type { Draft } from "@/postgres/index";

export interface Difference {
  field: string | null;
  mine: unknown;
  latest: unknown;
}

export function setValue(draft: Draft, field: string | null, value: unknown): Draft {
  if (field === null) return { ...draft, path: value as Draft["path"] };
  const content = { ...draft.content };
  if (value === undefined) delete content[field];
  else content[field] = value as Draft["content"][string];
  return { ...draft, content };
}

function equal(a: unknown, b: unknown) {
  if (typeof a === "object" && a && typeof b === "object" && b)
    return (
      Object.keys(a).length === Object.keys(b).length &&
      Object.entries(a).every(
        ([k, v]) => Object.hasOwn(b, k) && v === (b as Record<string, unknown>)[k],
      )
    );
  return a === b;
}

export function changedContentFields(draft: Draft, saved: Draft) {
  const names = new Set([...Object.keys(draft.content), ...Object.keys(saved.content)]);
  return [...names].filter((name) => !equal(draft.content[name], saved.content[name]));
}

export function changedFields(draft: Draft | null | undefined, saved: Draft | null) {
  if (!draft || !saved || draft === saved) return [];
  const changed = changedContentFields(draft, saved);
  return draft.path === saved.path ? changed : [...changed, "path"];
}

export function mergeDraft(base: Draft, mine: Draft, latest: Draft) {
  let merged = latest;
  const differences: Difference[] = [];
  for (const field of [
    null,
    ...new Set([...Object.keys(base.content), ...Object.keys(mine.content)]),
  ]) {
    const get = (draft: Draft) => (field === null ? draft.path : draft.content[field]);
    if (equal(get(base), get(mine)) || equal(get(mine), get(latest))) continue;
    if (!equal(get(base), get(latest)))
      differences.push({ field, mine: get(mine), latest: get(latest) });
    merged = setValue(merged, field, get(mine));
  }
  return { merged, differences };
}
