/**
 * Word lists for checker steps 2 and 6 and the prompts. `SPAIN_ONLY` and `PREFER_LATAM` mirror the single-word
 * entries of the same names in the skill's scripts/spanish.py (SYL-20); multi-word replacements are left out.
 */

/** Subject pronouns a learner may add or drop at the start (step 2). */
export const SUBJECT_PRONOUNS: ReadonlySet<string> = new Set([
  'yo', 'tú', 'él', 'ella', 'usted', 'nosotros', 'nosotras', 'ustedes', 'ellos', 'ellas',
]);

/** Peninsular words mapped to the Latin American one, shown with a note (step 2). */
export const SPAIN_ONLY: Readonly<Record<string, string>> = {
  ordenador: 'computadora', ordenadores: 'computadoras', móvil: 'celular', móviles: 'celulares', zumo: 'jugo',
  zumos: 'jugos', patata: 'papa', patatas: 'papas', gafas: 'lentes',
};

/** Words equal to the Latin American default with no note: carro and coche (step 2). */
export const PREFER_LATAM: Readonly<Record<string, string>> = {
  coche: 'carro', coches: 'carros', conducir: 'manejar', conduzco: 'manejo',
};

export const ARTICLES: ReadonlySet<string> = new Set(['el', 'la', 'los', 'las', 'un', 'una']);

/** Built-in ñ guard (step 6): typed with n, these are other words, so they are wrong, never a slip. */
export const N_TILDE_GUARD: ReadonlySet<string> = new Set(['ano', 'cana', 'pena', 'una', 'mono', 'sueno']);

/** tú forms against usted forms for the register prompt. */
export const TU_FORMS: ReadonlySet<string> = new Set(['tú', 'tu', 'te', 'ti', 'tus', 'contigo']);
export const USTED_FORMS: ReadonlySet<string> = new Set(['usted', 'se', 'su', 'sus', 'le']);

/**
 * Common English words that are not also common Spanish words (no "a", "me", "no", "he", "son", "come").
 * Used for "In Spanish, please." and dialogue repair.
 */
export const ENGLISH_WORDS: ReadonlySet<string> = new Set([
  'the', 'an', 'is', 'are', 'am', 'was', 'be', 'i', 'you', 'it', 'we', 'they', 'she', 'my', 'your', 'his', 'her',
  'our', 'their', 'to', 'of', 'and', 'in', 'on', 'at', 'for', 'with', 'from', 'what', 'where', 'when', 'who', 'how',
  'why', 'which', 'this', 'that', 'these', 'those', 'here', 'there', 'yes', 'please', 'thank', 'thanks', 'hello',
  'hi', 'bye', 'goodbye', 'good', 'morning', 'afternoon', 'evening', 'night', 'name', 'do', 'does', 'did', 'have',
  'has', 'want', 'like', 'need', 'can', 'could', 'would', 'will', 'not', 'dont', 'sorry', 'excuse', 'speak', 'live',
  'spanish', 'english', 'sir', 'madam', 'mrs', 'mr', 'much', 'very', 'nice', 'meet', 'how', 'many', 'some', 'water',
  'coffee', 'room', 'house', 'today', 'tomorrow', 'yesterday', 'now', 'again', 'slowly', 'understand', 'know',
  'friend', 'family', 'work', 'job', 'eat', 'drink', 'go', 'going', 'see', 'look', 'okay', 'ok',
]);
