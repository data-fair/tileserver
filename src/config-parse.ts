export const parseList = (v: string): string[] =>
  v ? v.split(',').map(s => s.trim()).filter(Boolean) : []

/** parses `alias:source` pairs into the list of aliases of each source */
export const parseAliases = (v: string): Record<string, string[]> => {
  if (!v) return {}
  const map: Record<string, string[]> = {}
  for (const pair of v.split(',')) {
    const [alias, source] = pair.split(':').map(s => s.trim())
    if (alias && source) (map[source] ??= []).push(alias)
  }
  return map
}

/**
 * serves an entry under its own key and under each of its aliases;
 * an alias wins over another entry that has the same own key, whatever the order
 */
export const addServingKeys = <T>(served: Record<string, T>, ownKey: string, aliases: string[] | undefined, entry: T): void => {
  served[ownKey] ??= entry
  for (const alias of aliases ?? []) served[alias] = entry
}

export const filterArtefacts = <T extends { _id: string }>(artefacts: T[], include: string[], exclude: string[]): T[] => {
  let filtered = artefacts
  if (include.length) filtered = filtered.filter(a => include.includes(a._id))
  if (exclude.length) filtered = filtered.filter(a => !exclude.includes(a._id))
  return filtered
}
