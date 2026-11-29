const RegExes = {
  // #region linkify
  /** URLs (starting with http://, https://, or ftp://) that aren't already in a link tag */
  URL_WITH_PROTOCOL: /(?<!href=")(\b(https?|ftp):\/\/[-A-Z0-9+&@#/%?=~_|!:,.;]*[-A-Z0-9+&@#/%=~_|])/gim,
  /** URLs starting with "www." (without // before it, or it'd re-link the ones done above) */
  URL_WITH_WWW: /(^|[^/"])(www\.[-A-Z0-9+&@#/%?=~_|!:,.;]*[-A-Z0-9+&@#/%=~_|]+(\b|$))/gim,
  /** Wrap email addresses in "mailto:" links */
  EMAIL: /(([a-zA-Z0-9\-_.])+@[a-zA-Z_]+?(\.[a-zA-Z]{2,6})+)/gim,
  // #endregion

  // #region LInkify Images
  IMG_TAG: /<img\s+.*?src="([^"]+?)"[^>]+?>/,
  IMG_ALT_PROP: /\balt="([^"]+?)"/,
  // #endregion

  // #region Shorten
  textReg: /(?<=>)(https?:\/\/.*?)(?=<\/a>)/,
  simpleDomain: /((?:[\w-]+\.)+[\w-]+)/,
  // #endregion

  // #region replaceFractions
  /**
   * single-digit `n/d`; a leading digit is allowed for compact mixed numbers ("23/4" → "2¾"),
   * a trailing one is not ("1/25", "1/10" are left alone). Unmapped pairs are left as-is.
   */
  FRACTIONS: /[1-7]\/[2-8](?!\d)/g,
  // #endregion

  // #region Find Author Credit
  AUTHOR: /^(?:#{3,6})?\s*(?:recipe )?(?:adapted (?:by|from)|author|by|courtesy(?: of)?|from(?: the)? kitchen of|from|source)\s*[ :-]\s*([A-Z][\w '"]+)/im,
  // #endregion
};

const Styles = Object.freeze({
  LINKED_IMG: 'img-link',
  JS_LINKED_IMG: 'js-img-link',
});

/** @type {Readonly<Record<string, string>>} */
const FractionsHash = Object.freeze({
  '1/2': '½',
  '1/3': '⅓',
  '2/3': '⅔',
  '1/4': '¼',
  '3/4': '¾',
  '1/5': '⅕',
  '2/5': '⅖',
  '3/5': '⅗',
  '4/5': '⅘',
  '1/6': '⅙',
  '5/6': '⅚',
  '1/7': '⅐',
  '1/8': '⅛',
  '3/8': '⅜',
  '5/8': '⅝',
  '7/8': '⅞',
});

/**
 * handy function to create links in the markdown text
 * @see https://stackoverflow.com/a/3890175/1167783
 * @param {string} value HTML
 * @returns {string}
 */
export const linkify = (value) => value
  .replace(RegExes.URL_WITH_PROTOCOL, '<a href="$1">$1</a>')
  .replace(RegExes.URL_WITH_WWW, '$1<a href="http://$2">$2</a>')
  .replace(RegExes.EMAIL, '<a href="mailto:$1">$1</a>');

/**
 * Violating one of my goals to keep this "pure" -- all front-end
 * agnostic, but should apply a class for future me to tinker.
 * @param {string} text HTML
 * @returns {string}
 */
export const linkifyImages = (text) => text
  .replace(new RegExp(RegExes.IMG_TAG, 'gm'), (imgTag) => {
    const [, src] = imgTag.match(RegExes.IMG_TAG) || [];
    const [, alt] = imgTag.match(RegExes.IMG_ALT_PROP) || [];
    return `<a href="${src}" target="_blank" class="${Styles.LINKED_IMG} ${Styles.JS_LINKED_IMG}" title="${alt || ''}">${imgTag}</a>`;
  });

/**
 * Finds an author credit such as "By Pat Baker" or "Adapted from: Julia Child".
 * @param {string} text recipe markdown
 * @returns {string} the name, or `''` when there isn't one
 */
export const getAuthor = (text) => {
  let [, author] = `${text}`.match(RegExes.AUTHOR) || [];
  if (!author) {
    return '';
  }
  author = author.trim();
  return /[A-Z]/.test(author[0]) ? author : '';
};

/**
 * Replaces complete URL with only the domain, i.e. strips
 * off path & protocol.
 * ex: `https://recipes.painswick.edu.uk/puddings/christmas.html`
 * is converted to just `recipes.painswick.edu.uk`
 * @param {string} value an `<a>` element's HTML
 * @returns {string}
 */
export const shorten = (value) => value
  .replace(RegExes.textReg, (match) => match.match(RegExes.simpleDomain)?.[1] ?? match);

/**
 * Replaces plain fractions with their Unicode symbol, e.g. `1/2` → `½`. Fractions without a
 * symbol (such as `3/7`) are returned unchanged.
 * @param {string} value
 * @returns {string}
 */
export const replaceFractions = (value) => value
  .replace(RegExes.FRACTIONS, (m) => FractionsHash[m] ?? m);

/**
 * Replaces "straight" quotes with HTML encoded "curly" quotes. Avoids replacing quotes in HTML tags.
 * @param {string} value
 * @returns {string}
 */
export const replaceQuotes = (value) => value.replace(/(?<!=)"([^"\n>]+)"(?=[\s<])/g, '&ldquo;$1&rdquo;');

/**
 * Converts a string to title case by replacing the first character of each word with uppercase.
 * @param {string} value - The string to convert to title case.
 * @returns {string} The string in title case.
 */
export const titleCase = (value) => value.trim().replace(/\b\w/g, (word) => word.toUpperCase());

/**
 * Replaces "-" with spaces, removes double spaces, and returns the title case of the result.
 * @param {string} value - The string to process.
 * @returns {string} The processed string in title case.
 */
export const fileNameToTitleCase = (value) => {
  const processedString = value.trim().replace(/-/g, ' ').replace(/\s+/g, ' ');
  return titleCase(processedString);
};
