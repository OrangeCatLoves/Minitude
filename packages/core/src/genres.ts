/**
 * Genres: sets of questions played on their own, from their own button on the title screen, never in the Daily, a normal solo run or
 * multiplayer (those play the General questions). One so far (the owner, 10 Dec 2026: a yellow button on the main menu,
 * "For the Singaporeans :)"). A genre's questions are stored with `general = 0` and the genre's category.
 */
export interface Genre {
  /** what the browser sends when it asks for a run of this genre */
  id: string
  /** the category its questions are stored under (shown with each question, and the gem cabinet's shelf) */
  category: string
  /** the title screen's button */
  button: string
}
export const GENRES: readonly Genre[] = [
  { id: 'singapore', category: 'For Singaporeans :)', button: 'FOR THE SINGAPOREANS :)' },
]
export const genreById = (id: unknown): Genre | null => GENRES.find((g) => g.id === id) ?? null
export const isGenreCategory = (category: string): boolean => GENRES.some((g) => g.category === category)
