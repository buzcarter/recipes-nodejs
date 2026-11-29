import { KeyNames, updateKey } from './preferences.js';
import { getElements } from './dom.js';

/** Index layouts; keep in sync with `IndexViews` in `src/buildRecipeIndex.js`. */
const ViewTypes = Object.freeze([
  'content',
  'compact-list',
  'grid',
]);

const Selectors = {
  RADIO_BTN: '.js-view-radio-btn',
};

/** @param {string} view one of `ViewTypes` */
function setView(view) {
  ViewTypes.forEach((name) => document.body.classList.toggle(`view--${name}`, name === view));
  getElements(Selectors.RADIO_BTN)
    .forEach((btn) => btn.setAttribute('aria-checked', String(btn.dataset.view === view)));
}

/** @this {HTMLElement} */
function onClick() {
  const view = this.dataset.view || ViewTypes[0];
  updateKey(KeyNames.VIEW, view);
  setView(view);
}

/**
 * Wires up the layout buttons.
 * @param {string} initialIndexView layout to start with
 */
export function init(initialIndexView) {
  getElements(Selectors.RADIO_BTN)
    .forEach((item) => item.addEventListener('click', onClick));
  setView(ViewTypes.includes(initialIndexView) ? initialIndexView : ViewTypes[0]);
}
