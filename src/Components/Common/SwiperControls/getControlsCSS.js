/**
	* getControlsCSS
	*
	* Per-block CSS for SwiperControls. It mostly sets custom properties on the wrapper; SwiperControls.scss
	* holds the static layout and consumes them. Frontend-safe: imports only bpl-tools/utils.
	*
	* @param selector: wrapper selector, e.g. '#bicbCarousel-3 .bicbSlider' (String)
	* @param navigation: resolved carouselOptions.navigation (Object)
	* @param pagination: resolved carouselOptions.pagination (Object)
	* @param isNavigation: arrows on/off (Boolean)
	* @param isPagination: pagination on/off (Boolean)
	*
	* @returns CSS (String)
	*/

import { mobileBreakpoint, tabBreakpoint } from '../../../../../bpl-tools/utils/data';
import { getBorderCSS, isValidCSS } from '../../../../../bpl-tools/utils/getCSS';
import { sanitizeCSSValue } from '../../../../../bpl-tools/utils/common';
import { DEVICES, getControlsLayout, getDeviceValue } from './resolveControls';

const BAND_GAP = '16px';

// A saved value printed straight into the rules below: it must stay one CSS value (no ; { } < > \ or url()), or the fallback is used.
// Comment markers and quotes are refused too (the sanitizer strips "/*" once, so "//**" would still become "/*"); sizes never need them.
// The attribute itself is left as saved
const cssValue = (value, fallback = '') => {
	const clean = sanitizeCSSValue(value);

	return clean && !/\/\*|\*\/|["']/.test(clean) ? clean : fallback;
};

// Height a pagination row needs
const getPagHeight = (type, size) => {
	switch (type) {
		case 'fraction':
			return `calc(max(${size}, 14px) * 1.4 + 8px)`;
		case 'progressbar':
			return '3px';
		default:
			return `max(${size}, 20px)`;
	}
}

// Width a left/right-center column needs beside the track
const getPagWidth = (type, size) => {
	switch (type) {
		case 'fraction':
			return `calc(max(${size}, 14px) * 3.4)`;
		case 'progressbar':
			return '3px';
		default:
			return `max(${size}, 20px)`;
	}
}

const band = sizes => {
	const list = sizes.filter(Boolean);
	if (!list.length) {
		return '0px';
	}
	return `calc(${1 === list.length ? list[0] : `max(${list.join(', ')})`} + ${BAND_GAP})`;
}

// Space the wrapper reserves around the track for controls that sit outside it, for the controls visible on that device
const getReserve = (layout, navSize, pagSize, isNavOn, isPagOn) => {
	const { navPos, navEdge, navInside, pagType, pagEdge, pagSide } = layout;
	const navBand = edge => isNavOn && edge === navEdge && !navInside && navSize;
	const pagBand = edge => isPagOn && edge === pagEdge && getPagHeight(pagType, pagSize);
	const sideBand = side => band([isPagOn && side === pagSide && getPagWidth(pagType, pagSize)]);
	const x = isNavOn && 'sides-outside' === navPos ? `calc(${navSize} + ${BAND_GAP})` : '0px';

	// Side bands only exist with a left/right-center pagination outside; they are restated per device so a hidden one gives its space back
	const bands = pagSide ? ` --bicb-band-left: ${sideBand('left')}; --bicb-band-right: ${sideBand('right')};` : '';

	return `--bicb-pad-top: ${band([navBand('top'), pagBand('top')])}; --bicb-pad-bottom: ${band([navBand('bottom'), pagBand('bottom')])}; --bicb-pad-x: ${x};${bands}`;
}

const getControlsCSS = ({ selector = '.bicbSlider', navigation = {}, pagination = {}, isNavigation = true, isPagination = true } = {}) => {
	const layouts = {
		desktop: getControlsLayout({ navigation, pagination, isNavigation, isPagination }),
		mobile: getControlsLayout({ navigation, pagination, isNavigation, isPagination, device: 'mobile' })
	};
	layouts.tablet = layouts.desktop;
	const { hasNav, hasPag, navStyle, navPos, pagType } = layouts.desktop;

	if (!hasNav && !hasPag) {
		return '';
	}

	const { inDesktop: navDesk = true, inTablet: navTab = true, inMobile: navMob = true, size: rawNavSize, iconSize = '25px', colors = {}, hoverColors = {}, nextColors = {}, nextHoverColors = {}, borderWidth, splitGap } = navigation || {};
	const { inDesktop: pagDesk = true, inTablet: pagTab = true, inMobile: pagMob = true, size: rawPagSize, colors: pagColors = {}, border = {} } = pagination || {};

	// An emptied size control would otherwise produce `calc( + 16px)`
	const navSize = cssValue(rawNavSize, '40px');
	const pagSize = cssValue(rawPagSize, '12px');
	const isBordered = 'circle' === navStyle || 'square' === navStyle;
	const radius = 'circle' === navStyle ? '50%' : 'square' === navStyle ? '8px' : '0';

	// Child combinators so a carousel nested in a slide keeps its own controls
	const navSl = `${selector} > .bicbSliderNav`;
	const btnSl = (suffix = '') => `${navSl} > .bicbSliderNavPrev${suffix}, ${navSl} > .bicbSliderNavNext${suffix}`;
	const pagSl = (suffix = '') => `${selector} > .bicbSliderPagination${suffix}`;

	// Visibility per device; Show On Desktop is new, so it is on unless saved off
	const visible = {
		desktop: { nav: false !== navDesk, pag: false !== pagDesk },
		tablet: { nav: false !== navTab, pag: false !== pagTab },
		mobile: { nav: false !== navMob, pag: false !== pagMob }
	};

	// Next arrow can differ from Prev (e.g. filled vs outlined); an unset hover key follows the Next colour, not the shared hover
	const nextVars = ['color', 'bg', 'border'].map(key => `
		${isValidCSS(`--bicb-nav-${key}`, nextColors?.[key])}
		${isValidCSS(`--bicb-nav-hover-${key}`, nextHoverColors?.[key] || nextColors?.[key])}
	`).join('').trim();

	const navVars = hasNav ? `
		${isValidCSS('--bicb-nav-size', navSize)}
		${isValidCSS('--bicb-nav-icon-size', iconSize)}
		${isValidCSS('--bicb-nav-color', colors?.color)}
		${isValidCSS('--bicb-nav-bg', colors?.bg)}
		${isValidCSS('--bicb-nav-border', colors?.border)}
		${isValidCSS('--bicb-nav-hover-color', hoverColors?.color)}
		${isValidCSS('--bicb-nav-hover-bg', hoverColors?.bg)}
		${isValidCSS('--bicb-nav-hover-border', hoverColors?.border)}
		--bicb-nav-border-width: ${isBordered ? cssValue(borderWidth, '1px') : '0px'};
		--bicb-nav-radius: ${radius};
		${'center-split' === navPos ? isValidCSS('--bicb-nav-split-gap', getDeviceValue(splitGap, 'desktop')) : ''}
	` : '';

	const pagVars = hasPag ? `
		${isValidCSS('--bicb-pag-size', pagSize)}
		${isValidCSS('--bicb-pag-color', pagColors?.color)}
		${isValidCSS('--bicb-pag-active', pagColors?.activeColor)}
	` : '';

	// Only emitted when a control is hidden somewhere; mobile sits inside the tablet query, so it restates `display` to show again
	const navHides = hasNav && [navDesk, navTab, navMob].includes(false);
	const pagHides = hasPag && [pagDesk, pagTab, pagMob].includes(false);
	const hides = navHides || pagHides;

	// Restating `display` beats Swiper's lock/disabled hiding, so those states are restated after it
	const displayCSS = device => {
		const { nav, pag } = visible[device];

		return `
			${navHides ? `${btnSl()}{ display: ${nav ? 'inline-flex' : 'none'}; } ${btnSl('.swiper-button-lock')}{ display: none; }` : ''}
			${pagHides ? `${pagSl()}{ display: ${pag ? 'flex' : 'none'}; } ${pagSl('.swiper-pagination-lock')}, ${pagSl('.swiper-pagination-disabled')}{ display: none; }` : ''}
		`;
	};

	// Only the dots and pills draw a border
	const pagBorder = type => hasPag && ['bullets', 'pills'].includes(type) ? `${pagSl(' > .swiper-pagination-bullet')}{ ${getBorderCSS(border || {})} }` : '';

	// Everything else that can change per device, as { key: css }; a device only restates the parts that differ from the one it inherits
	const deviceParts = device => {
		const layout = layouts[device];
		const { nav, pag } = visible[device];

		return {
			reserve: `${selector}{ ${getReserve(layout, navSize, pagSize, hasNav && nav, hasPag && pag)} }`,
			split: hasNav && 'center-split' === navPos ? `${selector}{ ${isValidCSS('--bicb-nav-split-gap', getDeviceValue(splitGap, device) || '120px')} }` : '',
			mobileLook: layout.pagType !== pagType ? pagBorder(layout.pagType) : '' // The mobile type can draw a border where the desktop one doesn't
		};
	};

	const parts = Object.fromEntries(DEVICES.map(device => [device, deviceParts(device)]));
	const changed = (device, prev) => Object.keys(parts[device]).filter(key => parts[device][key] !== parts[prev][key]).map(key => parts[device][key]).join(' ');
	const tabletCSS = changed('tablet', 'desktop');
	// Mobile compares with what is in force on tablet (the tablet part when it was restated, else desktop's, which is the same string)
	const mobileCSS = changed('mobile', 'tablet');

	return `
		${selector}{
			${navVars}
			${pagVars}
		}
		${parts.desktop.reserve}

		${hasNav ? `
			${btnSl('.swiper-button-disabled')}{ opacity: .35; cursor: default; }
			${nextVars ? `${navSl} > .bicbSliderNavNext{ ${nextVars} }` : ''}
		` : ''}

		${pagBorder(pagType)}

		${hides ? displayCSS('desktop') : ''}

		${hides || tabletCSS.trim() ? `
			${tabBreakpoint}{
				${hides ? displayCSS('tablet') : ''}
				${tabletCSS}
			}
		` : ''}

		${hides || mobileCSS.trim() ? `
			${mobileBreakpoint}{
				${hides ? displayCSS('mobile') : ''}
				${mobileCSS}
			}
		` : ''}
	`.replace(/\s+/g, ' ');
}

export default getControlsCSS;
