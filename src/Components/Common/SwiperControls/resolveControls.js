/**
	* resolveControls / getControlsLayout
	*
	* Pure helpers shared by the hook, the component and the CSS generator, so the three never disagree about where a control sits.
	* Frontend-safe: no @wordpress imports.
	*
	* resolveControls( carouselOptions, legacy, defaults ) => carouselOptions with resolved `navigation` and `pagination`
	* @param carouselOptions: (Object) saved block attribute
	* @param legacy: { prevNextSize, prevNextColor, pageSize, pageColor } (Object) old top-level look attributes
	* @param defaults: { navigation, pagination } (Object) block.json defaults
	*
	* getControlsLayout( { navigation, pagination, isNavigation, isPagination, autoplay } ) => effective placement (Object)
	* getPagination2Layout( { pagination2, autoplay } ) => placement of the optional second pagination, or null when it is off (Object|null)
	*
	* Per-device values: a plain value is desktop and is inherited by tablet and mobile.
	* getDeviceValue( value, device ) => value for 'desktop' | 'tablet' | 'mobile' from a plain value or { desktop, tablet, mobile }
	* getDeviceBox( box, device ) => { top, right, bottom, left } from a flat box or one with { desktop, tablet, mobile } boxes; a device box with any side set replaces the inherited box whole, so a side can go back to `auto`
	* getDeviceThumbs( thumbs, device ) => thumbs with that device's { width, height, gap } (thumbs.tablet / thumbs.mobile) over the desktop ones
	*
	* Every key added after the first release is optional and defaults to the old look, so saved posts render unchanged.
	*/

// Class name from an attribute value: camelClass('navPos', 'bottom-center') => 'navPosBottomCenter'
export const camelClass = (prefix, value) => prefix + String(value ?? '').split(/[-_\s]+/).filter(Boolean).map(part => part.charAt(0).toUpperCase() + part.slice(1)).join('');

const NAV_STYLES = ['plain', 'circle', 'square', 'text'];
const NAV_POSITIONS = ['sides-inside', 'sides-outside', 'center-split', 'top-left', 'top-right', 'bottom-left', 'bottom-center', 'bottom-right', 'custom'];
const PAG_TYPES = ['bullets', 'pills', 'numbers', 'fraction', 'progressbar', 'thumbs', 'tabs'];
const PAG_POSITIONS = ['bottom-inside', 'bottom-outside', 'top-outside', 'left-center', 'right-center', 'with-navigation', 'custom'];
const PAG_ALIGNS = ['left', 'center', 'right'];
const TAB_STYLES = ['underline', 'pill', 'outline', 'numbered'];

// The second pagination has no slot between the arrows
const PAG2_POSITIONS = PAG_POSITIONS.filter(p => 'with-navigation' !== p);

// Types that can stack into a column; fraction and progressbar stay a row
const VERTICAL_TYPES = ['bullets', 'pills', 'numbers', 'thumbs', 'tabs'];

export const DEVICES = ['desktop', 'tablet', 'mobile'];

const DEEP_KEYS = ['colors', 'hoverColors', 'customPosition', 'nextColors', 'nextHoverColors', 'labels', 'thumbs'];

// Second pagination (usually a fraction counter beside the bullets); off unless saved
export const pagination2Defaults = {
	enabled: false,
	inTablet: true,
	inMobile: true,
	clickable: true,
	type: 'fraction',
	position: 'top-outside',
	align: 'right',
	direction: 'horizontal',
	inside: true,
	customPosition: { top: '', right: '', bottom: '', left: '' },
	size: '14px',
	colors: { color: '#146ef540', activeColor: '#146ef5' },
	autoplayProgress: false,
	animateNumbers: false,
	useAccent: false
};

const isObj = v => !!v && 'object' === typeof v && !Array.isArray(v);
const has = (v) => undefined !== v && null !== v && '' !== v;
const pick = (value, list, fallback) => list.includes(value) ? value : fallback;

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

const BOX_SIDES = ['top', 'right', 'bottom', 'left'];
const hasBox = box => isObj(box) && BOX_SIDES.some(side => has(box[side]));

export const getDeviceBox = (box, device = 'desktop') => {
	const value = isObj(box) ? box : {};
	const desktop = isObj(value.desktop) ? value.desktop : value;
	const boxes = { desktop, tablet: value.tablet, mobile: value.mobile };
	const found = chain(device).find(d => 'desktop' === d || hasBox(boxes[d])) || 'desktop';
	const picked = boxes[found] || {};

	return BOX_SIDES.reduce((acc, side) => ({ ...acc, [side]: has(picked[side]) ? picked[side] : '' }), {});
}

const THUMB_DEVICE_KEYS = ['width', 'height', 'gap'];

export const getDeviceThumbs = (thumbs, device = 'desktop') => {
	const value = isObj(thumbs) ? thumbs : {};
	const result = { ...value };
	chain(device).reverse().slice(1).forEach(d => {
		const own = isObj(value[d]) ? value[d] : {};
		THUMB_DEVICE_KEYS.forEach(key => has(own[key]) && (result[key] = own[key]));
	});
	return result;
}

// Mobile fallback type (e.g. tabs on desktop, bullets on phones); empty or the same type means none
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

	const pagination = mergeSection(pagDefaults, pagLegacy, savedPag);
	const pagination2 = mergeSection(pagination2Defaults, {}, isObj(options.pagination2) ? options.pagination2 : {});

	// Layouts that only hand `pagination` to the hook and getControlsCSS still find the second one here; not enumerable, so it is never saved
	Object.defineProperty(pagination, 'pagination2', { value: pagination2, enumerable: false });

	return {
		...options,
		navigation: mergeSection(navDefaults, navLegacy, savedNav),
		pagination,
		pagination2
	};
}

// Left/right-center pagination stacks into a column; inside the track or at custom offsets `direction` decides.
// A top/bottom band is one row high and the slot between the arrows is a row too, so a saved `vertical` stays a row there
const ROW_POSITIONS = ['top-outside', 'bottom-outside', 'with-navigation'];
const isVerticalPag = (type, position, direction) => VERTICAL_TYPES.includes(type) && (['left-center', 'right-center'].includes(position) || ('vertical' === direction && !ROW_POSITIONS.includes(position)));

// Thumbs with a custom card size and stacked thumbs/tabs can outgrow the track, so their strip scrolls to the active item
const isScrollPag = (type, vertical, thumbs) => ('thumbs' === type && (vertical || !!thumbs?.width || !!thumbs?.height)) || ('tabs' === type && vertical);

const getSideEdge = (position, inside) => ['left-center', 'right-center'].includes(position) && false === inside ? position.replace('-center', '') : null;

// `device`: 'mobile' swaps in pagination.mobileType; thumbs scrolling follows that device's card size
export const getControlsLayout = ({ navigation = {}, pagination = {}, isNavigation = true, isPagination = true, autoplay = false, device = 'desktop' } = {}) => {
	const nav = navigation || {};
	const pag = pagination || {};

	const hasNav = !!isNavigation;
	const hasPag = !!isPagination;

	const navStyle = pick(nav.style, NAV_STYLES, 'plain');
	const mobileType = 'mobile' === device ? getMobilePagType(pag) : '';
	const pagType = mobileType || pick(pag.type, PAG_TYPES, 'bullets');
	const pagAlign = pick(pag.align, PAG_ALIGNS, 'center');
	let navPos = pick(nav.position, NAV_POSITIONS, 'sides-inside');
	let pagPos = pick(pag.position, PAG_POSITIONS, 'bottom-inside');

	// "With navigation" needs arrows to sit between; without them the dots fall back to the default spot
	if ('with-navigation' === pagPos && (!hasNav || !hasPag)) {
		pagPos = 'bottom-inside';
	}
	const pagWithNav = hasPag && 'with-navigation' === pagPos;

	// Split side arrows can't hold pagination between them, so the group becomes a bottom row
	if (pagWithNav && (navPos.startsWith('sides-') || 'center-split' === navPos)) {
		navPos = 'bottom-center';
	}

	const navSides = navPos.startsWith('sides-');
	const navEdge = navPos.startsWith('top-') ? 'top' : navPos.startsWith('bottom-') ? 'bottom' : null;
	const navInside = !!navEdge && !!nav.inside;

	const isAutoplay = !!autoplay && false !== autoplay?.enabled;
	const pagVertical = isVerticalPag(pagType, pagPos, pag.direction);

	return {
		hasNav,
		hasPag,
		navStyle,
		navPos,
		navSides,
		navEdge,
		navInside,
		navOutside: (!!navEdge && !nav.inside) || 'sides-outside' === navPos,
		pagType,
		pagPos,
		pagAlign,
		pagWithNav,
		pagEdge: 'bottom-outside' === pagPos ? 'bottom' : 'top-outside' === pagPos ? 'top' : null,
		pagSide: getSideEdge(pagPos, pag.inside),
		pagVertical,
		pagScroll: isScrollPag(pagType, pagVertical, getDeviceThumbs(pag.thumbs, device)),
		pagTabsStyle: pick(pag.tabsStyle, TAB_STYLES, 'underline'),
		// Swiper offsets dynamic bullets along the slider axis, which a column can't follow
		pagDynamic: 'bullets' === pagType && !!pag.dynamicBullets && !pagVertical,
		pagProgress: hasPag && isAutoplay && !!pag.autoplayProgress,
		pagRoll: hasPag && 'fraction' === pagType && !!pag.animateNumbers
	};
}

export const getPagination2Layout = ({ pagination2 = {}, autoplay = false } = {}) => {
	const pag = pagination2 || {};
	if (!pag.enabled) {
		return null;
	}

	const type = pick(pag.type, PAG_TYPES, 'fraction');
	const position = pick(pag.position, PAG2_POSITIONS, 'top-outside');
	const isAutoplay = !!autoplay && false !== autoplay?.enabled;
	const vertical = isVerticalPag(type, position, pag.direction);

	return {
		type,
		position,
		align: pick(pag.align, PAG_ALIGNS, 'right'),
		edge: 'bottom-outside' === position ? 'bottom' : 'top-outside' === position ? 'top' : null,
		side: getSideEdge(position, pag.inside),
		vertical,
		scroll: isScrollPag(type, vertical, pag.thumbs),
		tabsStyle: pick(pag.tabsStyle, TAB_STYLES, 'underline'),
		progress: isAutoplay && !!pag.autoplayProgress,
		roll: 'fraction' === type && !!pag.animateNumbers
	};
}

export default resolveControls;
