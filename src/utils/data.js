export const prefix = 'bicbCarousel';

export const pricingUrl = typeof bicbpricingurl !== 'undefined' ? bicbpricingurl : 'https://bplugins.com/products/b-carousel-block/pricing/';

// The plugin folder's URL, ending in a slash. index.php prints it (const bicbpluginurl) before the editor and view scripts; without it, it is taken from the address of the running script (…/build/*.js)
const scriptUrl = 'undefined' !== typeof document ? document.currentScript?.src || '' : '';
export const pluginUrl = 'undefined' !== typeof bicbpluginurl ? bicbpluginurl : (/^(.*\/)build\//.exec(scriptUrl.split(/[?#]/)[0]) || [])[1] || '';

// Images the plugin ships (the demo placeholders and pattern photos), so the editor and the frontend never load them from another server
export const imagesUrl = `${pluginUrl}includes/images/`;

// A font picked in the caption Typography loads from Google Fonts only after an administrator turned that on. index.php prints const bicbgooglefonts (true/false) before
// the editor and view scripts, and const bicbgooglefontsurl (where that setting is, for administrators while it is off) before the editor script. Off when they are missing.
// Passed to bpl-tools' setGoogleFonts() in index.js (editor) and view.js (frontend)
export const getGoogleFonts = () => ({
	enabled: 'undefined' !== typeof bicbgooglefonts && true === bicbgooglefonts,
	settingsUrl: 'undefined' !== typeof bicbgooglefontsurl && 'string' === typeof bicbgooglefontsurl ? bicbgooglefontsurl : ''
});
