/**
 * Collects a recipe's HTML by section type (steps, notes, …) and fills the matching
 * `{{__<type>__}}` placeholders in a page template.
 */
export class SectionMgr {
  /**
   * @param {object} options
   * @param {string[] | Record<string, string>} options.definedTypes the standard section types
   *   (an array, or an object whose values are the types)
   * @param {string} [options.defaultType] where content under an unknown heading goes;
   *   without one, unknown types are kept as their own sections
   */
  constructor({ definedTypes, defaultType }) {
    if (Array.isArray(definedTypes)) {
      this.definedTypes = definedTypes;
    } else if (definedTypes && typeof definedTypes === 'object') {
      this.definedTypes = Object.keys(definedTypes).map((key) => definedTypes[key]);
    }
    this.defaultType = defaultType || '';
  }

  /** @type {string[]} */
  definedTypes = [];

  defaultType = '';

  /** @type {Record<string, string>} section type → its HTML */
  sections = {};

  /** @type {string[]} section types that weren't recognized, in order */
  unknownTypes = [];

  get hasWarnings() {
    return this.unknownTypes.length > 0;
  }

  get warnings() {
    return this.unknownTypes.join(', ');
  }

  get sectionsInUse() {
    return Object.keys(this.sections);
  }

  get sectionsUnused() {
    return this.definedTypes.filter((type) => !this.sections[type]);
  }

  /**
   * Appends `sectionHTML` to its section, wrapped in a `subsection--<name>` div.
   * @param {string} sectionType
   * @param {string} subsectionName the heading's id (`''` uses the section type)
   * @param {string} sectionHTML
   */
  add(sectionType, subsectionName, sectionHTML) {
    if (this.defaultType && !this.definedTypes.includes(sectionType)) {
      this.unknownTypes.push(sectionType);
      sectionType = this.defaultType;
    }
    this.sections[sectionType] = `${this.sections[sectionType] || ''}<div class="subsection--${subsectionName || sectionType}">${sectionHTML}</div>`;
  }

  /**
   * Fills each `{{__<sectionType>__}}` placeholder in `documentHTML` with its section's HTML,
   * and blanks the placeholders of defined sections that weren't used.
   */
  /**
   * @param {string} documentHTML
   * @returns {string}
   */
  replace(documentHTML) {
    Object.keys(this.sections)
      // function replacer: a string replacement would treat `$&`, `$$`, etc. in recipe text as patterns
      // eslint-disable-next-line no-return-assign
      .forEach((sectionType) => documentHTML = documentHTML.replace(`{{__${sectionType}__}}`, () => this.sections[sectionType]));

    // clean-up unused sections
    this.definedTypes
      // eslint-disable-next-line no-return-assign
      .forEach((sectionType) => documentHTML = documentHTML.replace(`{{__${sectionType}__}}`, ''));

    return documentHTML;
  }
}
