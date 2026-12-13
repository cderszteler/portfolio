/** The sections of the home page, in order. The header links to them. */
export const sections = ['journey', 'projects', 'about', 'contact'] as const
export type Section = typeof sections[number]
