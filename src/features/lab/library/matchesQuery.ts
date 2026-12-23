function folded(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
}

export function matchesQuery(text: string, query: string): boolean {
  return folded(text).includes(folded(query.trim()))
}
