import { linkify, replaceFractions, shorten } from '../libs/utils.js';

/* eslint-disable @stylistic/key-spacing */
/**
 * Predefined "standard" recipe sections, some with special formatting. Each one has a placeholder
 * in the recipe template, e.g. `{{__info__}}`, filled with that section's content.
 */
export const SectionTypes = Object.freeze({
  BASED_ON:       'basedon',
  HEADER:         'header',
  INFO:           'info',
  INGREDIENTS:    'ingredients',
  NOTES:          'notes',
  STEPS:          'steps',
});

/** Other heading names accepted for a section (compared against the heading's id, see `headingId`). */
/** @type {Readonly<Record<string, string[]>>} */
const SectionAliases = Object.freeze({
  [SectionTypes.BASED_ON]: ['credits', 'resources', 'source'],
  [SectionTypes.NOTES]:    ['tips', 'variations', 'nutritioninfo', 'nutrition', 'nutritionalfacts'],
  [SectionTypes.STEPS]:    ['directions', 'instructions', 'preparation', 'procedure', 'procedures', 'method'],
});

const Styles = Object.freeze({
  PAREN:            'paren',
  HAS_NUMERIC:      'ingredient--has-amt',
  NUMERIC:          'ingredient__amt',
  UNITS:            'ingredient__text',
  FRACTION_SYMBOL:  'ingredient__symbol',
});

const RegExes = Object.freeze({
  /** repeated heading ids are de-duplicated by appending `-1`, `-2`, … */
  DUPLICATE_ID:     /-\d+$/,
  LI:               /<li>(.|\n)+?<\/li>/gm,
  ANCHORS_SHORT:    /<a [^>]*?href="[^"]{10,}"[^>]*?>[^<]{10,}<\/a>/g,
  PARENS:           /\(([^)]+)\)/g,
  /**
   * An ingredient's leading amount, and the rest of the line.
   * * Watch for "-" v. "–" (em-dash)
   * * single letter or other abbreviations are included with amount (ex "1c", "2 oz", "20 ml")
   *
   * @example
   * "1 3/4 - 2 cups graham cracker crumbs"
   * "1 to 2 tablespoons lemon juice"
   * "½ cup calamansi concentrate"
   * "1/4 teaspoon vanilla extract"
   * "1.5 oz gin"
   */
  NUMERIC:          /<li>(~?[\d½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅐⅛⅜⅝⅞/ .–-]+(?:(?:to|-) \d+)?(?:["gcltT]|cup|oz|ml|lb|kg|gm|tsp|Tbsp)?\.?)\s+(.*)\s*<\/li>/,
  FRACTION_SYMBOL:  /([½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅐⅛⅜⅝⅞])/g,
});
/* eslint-enable @stylistic/key-spacing */

export const NumericRegEx = RegExes.NUMERIC;

/** @type {Set<string>} */
const definedTypes = new Set(Object.values(SectionTypes));

/** `true` for one of the standard `SectionTypes`. */
/** @param {string} sectionType */
export const isDefinedType = (sectionType) => definedTypes.has(sectionType);

/**
 * Which section a heading starts: a `SectionTypes` value, an alias's section, or — for an
 * unrecognized heading — the heading id itself.
 *
 * @param {string} id the heading's id (see `headingId` in `parseRecipe.js`), e.g. `nutritioninfo`
 * @returns {string} `''` when `id` is empty
 */
export function getSectionType(id) {
  if (!id) {
    return '';
  }

  // a second "## Steps" gets id "steps-1"; it's still the steps section
  const baseId = definedTypes.has(id) ? id : id.replace(RegExes.DUPLICATE_ID, '');
  if (definedTypes.has(baseId)) {
    return baseId;
  }

  return Object.keys(SectionAliases).find((type) => SectionAliases[type].includes(baseId)) || id;
}

/**
 * Optionally trims long "based on" link text down to just the domain.
 * @param {string} sectionHtml
 * @param {boolean} [shortenURLs]
 */
export function prettyBasedOnSection(sectionHtml, shortenURLs) {
  return shortenURLs
    ? sectionHtml.replace(RegExes.ANCHORS_SHORT, (anchor) => shorten(anchor))
    : sectionHtml;
}

/**
 * Marks up each ingredient: wraps a leading amount (and unit) so it can be styled apart from the
 * name, and dims anything in parentheses.
 * @param {string} sectionHtml
 * @param {boolean} [useFractionSymbols]
 */
export function prettyIngredientsSection(sectionHtml, useFractionSymbols) {
  return sectionHtml.replace(RegExes.LI, (str) => str
    .replace(RegExes.NUMERIC, (_, /** @type {string} */ amount, /** @type {string} */ name) => {
      if (useFractionSymbols) {
        amount = replaceFractions(amount);
      }
      amount = amount.replace(RegExes.FRACTION_SYMBOL, `<span class="${Styles.FRACTION_SYMBOL}">$1</span>`);
      return `<li class="${Styles.HAS_NUMERIC}"><span class="${Styles.NUMERIC}">${amount}</span> <span class="${Styles.UNITS}">${name}</span></li>`;
    })
    .replace(RegExes.PARENS, `<span class="${Styles.PAREN}">($1)</span>`));
}

/**
 * Applies the formatting for one section's type.
 *
 * @param {string} sectionType a `SectionTypes` value (or an unrecognized id)
 * @param {string} sectionHtml
 * @param {{ autoUrlSections?: string[], shortenURLs?: boolean, useFractionSymbols?: boolean }} options
 * @returns {string}
 */
export function transformSection(sectionType, sectionHtml, { autoUrlSections = [], shortenURLs, useFractionSymbols }) {
  let html = autoUrlSections.includes(sectionType) ? linkify(sectionHtml) : sectionHtml;

  switch (sectionType) {
    case SectionTypes.BASED_ON:
      html = prettyBasedOnSection(html, shortenURLs);
      break;
    case SectionTypes.INGREDIENTS:
      html = prettyIngredientsSection(html, useFractionSymbols);
      break;
  }
  return html;
}
