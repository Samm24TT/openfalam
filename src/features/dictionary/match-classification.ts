import type { MatchClassification } from "./search-index";

export function classifyMatch(
  key: string,
  query: string,
): MatchClassification | undefined {
  if (key === query) return "exact";
  if (key.startsWith(query)) return "prefix";
  if (key.includes(query)) return "substring";
}
