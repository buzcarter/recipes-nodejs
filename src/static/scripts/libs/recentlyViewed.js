import { KeyNames, getKey, updateMRUList } from './preferences.js';
import { getElement } from './dom.js';
import { fileNameToTitleCase } from '../../../libs/utils.js';

const MAX_LIST_LENGTH = 50;

/* eslint-disable @stylistic/key-spacing */
const Selectors = {
  RECIPE_LIST:           '#recipe-list',

  RECENTLY_VIEWED_BTN:   '#show-recents-btn',

  MODAL:                 '#show-recents-modal',
  MODAL_CONTENT:         '#show-recents-content',
  MODAL_CLOSE_BTN:       '#show-recents-close-btn',
};
/* eslint-enable @stylistic/key-spacing */

/** Display name for a recipe's file name; the same text the index page shows. */
export const toDisplay = fileNameToTitleCase;

/**
 * Recipe name from a link's `href` (`foo%20bar.html` → `foo bar`).
 * @param {string} href
 */
function hrefToName(href) {
  const encoded = href.replace(/^.*\/|\.html$/g, '');
  try {
    return decodeURIComponent(encoded);
  } catch {
    return encoded;
  }
}

/** @param {MouseEvent} e */
function onRecipeLinkClick(e) {
  const anchor = e.target instanceof Element ? e.target.closest('a') : null;

  if (anchor) {
    const value = anchor.getAttribute('href');
    if (value) {
      updateMRUList(KeyNames.RECENT, MAX_LIST_LENGTH, hrefToName(value));
    }
  }
}

/**
 * One recents-list entry; built with DOM nodes, since `name` comes from localStorage.
 * @param {string} name
 */
function createListItem(name) {
  const link = document.createElement('a');
  link.href = `${encodeURIComponent(name)}.html`;
  link.textContent = toDisplay(name);
  const item = document.createElement('li');
  item.append(link);
  return item;
}

/**
 * Opens the "Recently Visited" dialog. A native `<dialog>` opened with `showModal()` traps focus,
 * closes on Escape, and returns focus to the button afterward.
 */
function openModal() {
  getElement(Selectors.MODAL_CONTENT, HTMLUListElement)
    .replaceChildren(...getKey(KeyNames.RECENT, /** @type {string[]} */ ([])).map(createListItem));
  getElement(Selectors.MODAL, HTMLDialogElement).showModal();
  getElement(Selectors.RECENTLY_VIEWED_BTN, HTMLButtonElement).setAttribute('aria-expanded', 'true');
}

export function init() {
  const modal = getElement(Selectors.MODAL, HTMLDialogElement);
  const openBtn = getElement(Selectors.RECENTLY_VIEWED_BTN, HTMLButtonElement);

  openBtn.addEventListener('click', openModal);
  getElement(Selectors.MODAL_CLOSE_BTN, HTMLButtonElement).addEventListener('click', () => modal.close());
  // a click on the backdrop lands on the <dialog> itself (its contents are inside `.modal__inner`)
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.close();
    }
  });
  // however it closed (button, Escape, backdrop)
  modal.addEventListener('close', () => openBtn.setAttribute('aria-expanded', 'false'));

  // event delegation: record all recipe link clicks
  getElement(Selectors.RECIPE_LIST, HTMLUListElement).addEventListener('click', onRecipeLinkClick);
}
