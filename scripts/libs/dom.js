/**
 * The element matching `selector`, checked to be the expected kind. Throws (naming the selector)
 * when the page doesn't have it, so a template change that breaks a script fails clearly.
 *
 * @template {Element} T
 * @param {string} selector
 * @param {{ new(): T, name: string }} type expected element class, e.g. `HTMLInputElement`
 * @returns {T}
 */
export function getElement(selector, type) {
  const element = document.querySelector(selector);
  if (!(element instanceof type)) {
    throw new Error(`Expected a ${type.name} matching "${selector}"`);
  }
  return element;
}

/**
 * Every `HTMLElement` matching `selector`.
 * @param {string} selector
 * @returns {HTMLElement[]}
 */
export const getElements = (selector) => [...document.querySelectorAll(selector)]
  .filter((element) => element instanceof HTMLElement);
