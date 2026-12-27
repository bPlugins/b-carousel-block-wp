/**
	* resolveControls / getControlsLayout
	*
	* Pure helpers shared by the hook, the component and the CSS generator, so the three never disagree about where a control sits.
	* Frontend-safe: no @wordpress imports.
	*
	* resolveControls( carouselOptions, legacy, defaults ) => carouselOptions with resolved `navigation` and `pagination`; every other key stays as saved
	* @param carouselOptions: (Object) saved block attribute
	* @param legacy: { prevNextSize, prevNextColor, pageSize, pageColor } (Object) old top-level look attributes
	* @param defaults: { navigation, pagination } (Object) block.json defaults
	*
	* getControlsLayout( { navigation, pagination, isNavigation, isPagination, device } ) => effective placement (Object)
	*
	* getDeviceValue( value, device ) => value for 'desktop' | 'tablet' | 'mobile' from a plain value or { desktop, tablet, mobile }.
	* A plain value is desktop and is inherited by tablet and mobile.
	*
	* Every key added after the first release is optional and defaults to the old look, so saved posts render unchanged.
	* A value that is not in the lists below falls back to the default look.
	*/

// Class name from an attribute value: camelClass('navPos', 'bottom-center') => 'navPosBottomCenter'
export const camelClass = (prefix, value) => prefix + String(value ?? '').split(/[-_\s]+/).filter(Boolean).map(part => part.charAt(0).toUpperCase() + part.slice(1)).join('');

export const NAV_STYLES = ['plain', 'circle', 'square'];
export const NAV_POSITIONS = ['sides-inside', 'sides-outside', 'center-split', 'top-left', 'top-right', 'bottom-left', 'bottom-center', 'bottom-right'];
export const PAG_TYPES = ['bullets', 'pills', 'fraction', 'progressbar'];
export const PAG_POSITIONS = ['bottom-inside', 'bottom-outside', 'top-outside', 'left-center', 'right-center'];
const PAG_ALIGNS = ['left', 'center', 'right'];

// Types that can stack into a column; fraction and progressbar stay a row
export const VERTICAL_TYPES = ['bullets', 'pills'];

export const DEVICES = ['desktop', 'tablet', 'mobile'];

const DEEP_KEYS = ['colors', 'hoverColors', 'nextColors', 'nextHoverColors', 'labels'];

const isObj = v => !!v && 'object' === typeof v && !Array.isArray(v);
const has = (v) => undefined !== v && null !== v && '' !== v;
export const pick = (value, list, fallback) => list.includes(value) ? value : fallback;

const isDeviceObj = v => isObj(v) && DEVICES.some(d => d in v);

// Devices a value falls back through: mobile -> tablet -> desktop
const chain = device => DEVICES.slice(0, Math.max(0, DEVICES.indexOf(device)) + 1).reverse();

export const getDeviceValue = (value, device = 'desktop') => {
	if (!isDeviceObj(value)) {
		return value;
	}
	const found = chain(device).find(d => has(value[d]));
	return found ? value[found] : undefined;
}

// Mobile fallback type (e.g. pills on desktop, a fraction on phones); empty or the same type means none
export const getMobilePagType = (pagination = {}) => {
	const type = pagination?.mobileType;
	return PAG_TYPES.includes(type) && type !== pick(pagination?.type, PAG_TYPES, 'bullets') ? type : '';
}

// Matches the shipped default ('#146ef5' -> '#146ef540'); anything that is not plain hex keeps the default inactive colour
const withAlpha = (color, fallback) => {
	if ('string' !== typeof color) {
		return fallback;
	}
	const hex = color.trim();
	if (/^#[0-9a-f]{6}$/i.test(hex)) {
		return `${hex}40`;
	}
	if (/^#[0-9a-f]{3}$/i.test(hex)) {
		return `#${hex.slice(1).split('').map(c => c + c).join('')}40`;
	}
	return fallback;
}

// defaults < legacy look < saved keys; nested colour/box objects merge so a half-saved object keeps the rest of the defaults
const mergeSection = (defaults = {}, legacy = {}, saved = {}) => {
	const merged = { ...defaults, ...legacy, ...saved };

	DEEP_KEYS.forEach(key => {
		if (isObj(defaults[key]) || isObj(legacy[key]) || isObj(saved[key])) {
			merged[key] = { ...(defaults[key] || {}), ...(legacy[key] || {}), ...(isObj(saved[key]) ? saved[key] : {}) };
		}
	});

	return merged;
}

export const resolveControls = (carouselOptions = {}, legacy = {}, defaults = {}) => {
	const options = isObj(carouselOptions) ? carouselOptions : {};
	const { prevNextSize, prevNextColor, pageSize, pageColor } = legacy || {};
	const { navigation: navDefaults = {}, pagination: pagDefaults = {} } = defaults || {};

	const savedNav = isObj(options.navigation) ? options.navigation : {};
	const savedPag = isObj(options.pagination) ? options.pagination : {};

	// Old posts styled the arrow glyph with prevNextSize/Color; only fill keys the saved object never had
	const navLegacy = { colors: {}, hoverColors: {} };
	if (!has(savedNav.iconSize) && has(prevNextSize)) {
		navLegacy.iconSize = prevNextSize;
	}
	if (!has(savedNav.colors?.color) && has(prevNextColor)) {
		navLegacy.colors.color = prevNextColor;
	}
	// Hover inherits the legacy colour too, or old dark arrows would flash to the white default on hover
	if (!has(savedNav.hoverColors?.color) && has(prevNextColor)) {
		navLegacy.hoverColors.color = prevNextColor;
	}

	const pagLegacy = { colors: {} };
	if (!has(savedPag.size) && has(pageSize)) {
		pagLegacy.size = pageSize;
	}
	if (!has(savedPag.colors?.activeColor) && has(pageColor)) {
		pagLegacy.colors.activeColor = pageColor;
	}
	if (!has(savedPag.colors?.color) && has(pageColor)) {
		pagLegacy.colors.color = withAlpha(pageColor, pagDefaults?.colors?.color);
	}

	return {
		...options,
		navigation: mergeSection(navDefaults, navLegacy, savedNav),
		pagination: mergeSection(pagDefaults, pagLegacy, savedPag)
	};
}

// Left/right-center pagination stacks into a column; inside the track `direction` decides. A top/bottom band is one row high, so a saved `vertical` stays a row there
const ROW_POSITIONS = ['top-outside', 'bottom-outside'];
const isVerticalPag = (type, position, direction) => VERTICAL_TYPES.includes(type) && (['left-center', 'right-center'].includes(position) || ('vertical' === direction && !ROW_POSITIONS.includes(position)));

const getSideEdge = (position, inside) => ['left-center', 'right-center'].includes(position) && false === inside ? position.replace('-center', '') : null;

// `device`: 'mobile' swaps in pagination.mobileType
export const getControlsLayout = ({ navigation = {}, pagination = {}, isNavigation = true, isPagination = true, device = 'desktop' } = {}) => {
	const nav = navigation || {};
	const pag = pagination || {};

	const navPos = pick(nav.position, NAV_POSITIONS, 'sides-inside');
	const navEdge = navPos.startsWith('top-') ? 'top' : navPos.startsWith('bottom-') ? 'bottom' : null;

	const mobileType = 'mobile' === device ? getMobilePagType(pag) : '';
	const pagType = mobileType || pick(pag.type, PAG_TYPES, 'bullets');
	const pagPos = pick(pag.position, PAG_POSITIONS, 'bottom-inside');

	return {
		hasNav: !!isNavigation,
		hasPag: !!isPagination,
		navStyle: pick(nav.style, NAV_STYLES, 'plain'),
		navPos,
		navEdge,
		navInside: !!navEdge && !!nav.inside,
		navOutside: (!!navEdge && !nav.inside) || 'sides-outside' === navPos,
		pagType,
		pagPos,
		pagAlign: pick(pag.align, PAG_ALIGNS, 'center'),
		pagEdge: 'bottom-outside' === pagPos ? 'bottom' : 'top-outside' === pagPos ? 'top' : null,
		pagSide: getSideEdge(pagPos, pag.inside),
		pagVertical: isVerticalPag(pagType, pagPos, pag.direction)
	};
}

export default resolveControls;
