/**
 * Shared JSDoc types for the build (no runtime code). Use them as
 * `@param {import('./types.js').BuildOptions} options`.
 *
 * @typedef {typeof import('../config.js').default} Config
 *   settings from `config.js` (also the shape of `config.local.js` and command-line overrides)
 *
 * @typedef {Config & {
 *   imagesPath: string,
 *   outputPath: string,
 *   recipesPath: string,
 *   staticPath: string,
 *   templatesPath: string,
 * }} BuildOptions settings plus the resolved absolute folder paths
 *
 * @typedef {object} SourceFile a file found in the recipe or image folder
 * @property {string} file absolute path
 * @property {string} fileName file name with extension, e.g. `apple-pie.jpg`
 * @property {string} name file name without extension, e.g. `apple-pie`
 *
 * @typedef {'landscape' | 'portrait' | 'square'} Orientation
 *
 * @typedef {SourceFile & { width?: number, height?: number, orientation?: Orientation }} ImageInfo
 *   a recipe image; size and orientation are added once read
 *
 * @typedef {object} RecipeInfo
 * @property {string} name the recipe's file name, without extension
 * @property {string} author detected author credit
 */

export {};
