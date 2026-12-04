export function normalizeSearchText(text: string): string {
  return text.normalize("NFC").trim().toLowerCase().normalize("NFC");
}

export function isNfc(text: string): boolean {
  return text === text.normalize("NFC");
}
