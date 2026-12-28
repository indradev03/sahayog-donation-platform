export type Language = "en" | "ne";

type Dictionary = Record<string, string>;

const dictionaries: Record<Language, Dictionary> = { en: {}, ne: {} };

/**
 * Each translation file registers itself when it is first imported, so a page
 * only downloads the dictionaries it uses. Any component calling t() must
 * import the translation file(s) that define its keys.
 */
export function registerTranslations(translations: Record<Language, Dictionary>) {
  Object.assign(dictionaries.en, translations.en);
  Object.assign(dictionaries.ne, translations.ne);
}

export function lookupTranslation(language: Language, key: string): string {
  return dictionaries[language][key] || key;
}
