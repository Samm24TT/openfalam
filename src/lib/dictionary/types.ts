export const partsOfSpeech = [
  "noun",
  "verb",
  "adjective",
  "adverb",
  "pronoun",
  "adposition",
  "conjunction",
  "interjection",
  "determiner",
  "numeral",
  "particle",
  "other",
] as const;

export type PartOfSpeech = (typeof partsOfSpeech)[number];
export type VerificationStatus = "verified";

export interface BilingualExample {
  falam: string;
  english: string;
}

export interface DictionarySense {
  id: string;
  partOfSpeech: PartOfSpeech;
  definition: string;
  glosses: string[];
  examples?: BilingualExample[];
}

export type DictionaryProvenance =
  | { sourceType: "original"; sourceRef?: string | null }
  | { sourceType: "authorized"; sourceRef: string };

export interface DictionaryEntry {
  id: string;
  headword: string;
  language: "cfm";
  variants?: string[];
  senses: DictionarySense[];
  provenance: DictionaryProvenance;
  reviewStatus: VerificationStatus;
  createdAt: string;
  updatedAt: string;
}

export interface DatasetMetadata {
  name: string;
  version: string;
  schemaVersion: string;
  sourceLanguage: "cfm";
  targetLanguage: "en";
  license: "CC0-1.0";
  entryCount: number;
}
