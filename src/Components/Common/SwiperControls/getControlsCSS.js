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
	* @param pagination2 (optional): resolved carouselOptions.pagination2; defaults to the one resolveControls links to `pagination` (Object)
	*
	* @returns CSS (String)
	*/

import { mobileBreakpoint, tabBreakpoint } from '../../../../../bpl-tools/utils/data';
import { getBorderCSS, isValidCSS } from '../../../../../bpl-tools/utils/getCSS';
import { sanitizeCSSValue } from '../../../../../bpl-tools/utils/common';
import { DEVICES, getControlsLayout, getDeviceBox, getDeviceThumbs, getDeviceValue, getPagination2Layout } from './resolveControls';

const BAND_GAP = '16px';

// A saved value printed straight into the rules below: it must stay one CSS value (no ; { } < > \ or url()), or the fallback is used.
// Comment markers and quotes are refused too (the sanitizer strips "/*" once, so "//**" would still become "/*"); sizes never need them.
// The attribute itself is left as saved
const cssValue = (value, fallback = '') => {
	const clean = sanitizeCSSValue(value);

	return clean && !/\/\*|\*\/|["']/.test(clean) ? clean : fallback;
};

const num = (value, fallback) => {
	const n = parseFloat(value);
	return Number.isFinite(n) ? n : fallback;
}

// Thumbnail card box; without a custom width/height/scale it is the original 64px 16:10 card (44px row)
const getThumbBox = (thumbs = {}) => {
	const { width, height, activeScale } = thumbs || {};
	const scale = Math.max(1, num(activeScale, 1));
	const w = cssValue(width, '64px');
	const h = cssValue(height, `calc(${w} * .625)`);
	const isCustom = !!cssValue(width) || !!cssValue(height) || 1 !== scale;

	return {
		height: isCustom ? `calc(${h} * ${scale} + 4px)` : '44px',
		width: `calc(${w} * ${scale} + 4px)`
	};
}

// Height a pagination row needs; tabs and thumbs are taller than a row of dots
// `isBox`: numbers drawn as filled boxes (they get .4em padding above and below)
const getPagHeight = (type, size, { thumbs, subtitle, isBox } = {}) => {
	switch (type) {
		case 'thumbs':
			return getThumbBox(thumbs).height;
		case 'tabs':
			return subtitle ? `calc(max(${size}, 14px) * 2.6 + 22px)` : `calc(max(${size}, 14px) * 1.4 + 20px)`;
		case 'numbers':
			return isBox ? `calc(max(${size}, 14px) * 2.2 + 8px)` : `calc(max(${size}, 14px) * 1.4 + 8px)`;
		case 'fraction':
			return `calc(max(${size}, 14px) * 1.4 + 8px)`;
		case 'progressbar':
			return '3px';
		default:
			return `max(${size}, 20px)`;
	}
}

// Width a left/right-center column needs beside the track
const getPagWidth = (type, size, { thumbs } = {}) => {
	switch (type) {
		case 'thumbs':
			return getThumbBox(thumbs).width;
		case 'tabs':
			// Capped at a share of the block, so on a phone the side band can't squeeze the track to a sliver (long labels ellipsize)
			return 'min(180px, 35%)';
		case 'numbers':
			return `calc(max(${size}, 14px) * 1.6 + 4px)`;
		case 'fraction':
			return `calc(max(${size}, 14px) * 3.4)`;
		case 'progressbar':
			return '3px';
		default:
			return `max(${size}, 20px)`;
	}
}

const band = heights => {
	const list = heights.filter(Boolean);
	if (!list.length) {
		return '0px';
	}
	return `calc(${1 === list.length ? list[0] : `max(${list.join(', ')})`} + ${BAND_GAP})`;
}

// Space the wrapper reserves around the track for controls that sit outside it, for the controls visible on that device.
// `second` = { layout, height, width, isOn } of the second pagination, or null
const getReserve = (layout, navSize, pagHeight, isNavOn, isPagOn, pagWidth, second = null) => {
	const { navPos, navEdge, navInside, pagEdge, pagWithNav, pagSide } = layout;
	const top = [];
	const bottom = [];
	const sides = { left: [], right: [] };
	let x = '0px';

	const groupHeights = [isNavOn && navSize, pagWithNav && isPagOn && pagHeight].filter(Boolean);
	if (navEdge && !navInside && groupHeights.length) {
		('top' === navEdge ? top : bottom).push(1 < groupHeights.length ? `max(${groupHeights.join(', ')})` : groupHeights[0]);
	}
	if (isNavOn && 'sides-outside' === navPos) {
		x = `calc(${navSize} + ${BAND_GAP})`;
	}
	if (isPagOn && pagEdge) {
		('top' === pagEdge ? top : bottom).push(pagHeight);
	}
	if (isPagOn && pagSide) {
		sides[pagSide].push(pagWidth);
	}
	if (second?.isOn && second.layout.edge) {
		('top' === second.layout.edge ? top : bottom).push(second.height);
	}
	if (second?.isOn && second.layout.side) {
		sides[second.layout.side].push(second.width);
	}

	// Side bands only exist with a left/right-center pagination outside; they are restated per device so a hidden one gives its space back
	const hasBands = !!pagSide || !!second?.layout.side;
	const bands = hasBands ? ` --bicb-band-left: ${band(sides.left)}; --bicb-band-right: ${band(sides.right)};` : '';

	return `--bicb-pad-top: ${band(top)}; --bicb-pad-bottom: ${band(bottom)}; --bicb-pad-x: ${x};${bands}`;
}

// Per-pagination look (shared by both paginations): thumbs, active fill/scale and the accent colour
const getPagLookCSS = (pagSl, pag = {}, type, isDynamic, isMain) => {
	const { colors = {}, thumbs = {}, activeScale, useAccent, barWidth, radius } = pag || {};
	const scale = num(activeScale, 1);
	const bulletSl = suffix => pagSl(` > .swiper-pagination-bullet${suffix}`);

	const vars = [
		isValidCSS('--bicb-pag-active-bg', colors?.activeBg),
		isMain ? isValidCSS('--bicb-pag-bar-width', barWidth) : '',
		...('thumbs' === type ? [
			isValidCSS('--bicb-thumb-w', thumbs?.width),
			isValidCSS('--bicb-thumb-h', thumbs?.height),
			isValidCSS('--bicb-thumb-radius', thumbs?.radius),
			isValidCSS('--bicb-thumb-gap', thumbs?.gap),
			isValidCSS('--bicb-thumb-opacity', thumbs?.opacity),
			isValidCSS('--bicb-thumb-active-opacity', thumbs?.activeOpacity)
		] : []),
		// Numbers as boxes: fill, active fill (--bicb-pag-active-bg above) and corners; any fill switches to the box padding
		...('numbers' === type ? [
			isValidCSS('--bicb-pag-num-bg', colors?.bg),
			isValidCSS('--bicb-pag-num-radius', radius),
			colors?.bg || colors?.activeBg ? '--bicb-pag-num-pad: .4em .6em;' : ''
		] : []),
		// A scaled-up active card needs that much more room inside a scrolling strip, or the strip clips it and its ring
		...('thumbs' === type && 1 < num(thumbs?.activeScale, 1) ? [`--bicb-thumb-pad: calc(var(--bicb-thumb-w, 64px) * ${((num(thumbs.activeScale, 1) - 1) / 2).toFixed(3)} + 6px);`] : []),
		// Declared on the pagination element, so it reads the --bicb-accent the hook copies there from the active slide
		useAccent ? `--bicb-pag-active: var(--bicb-accent, ${cssValue(colors?.activeColor, '#146ef5')});` : ''
	].join(' ').trim();

	return `
		${vars ? `${pagSl()}{ ${vars} }` : ''}
		${['bullets', 'pills'].includes(type) && !isDynamic && 1 !== scale ? `${bulletSl('-active')}{ transform: scale(${scale}); }` : ''}
		${'numbers' === type && colors?.activeBg ? `${bulletSl('::after')}{ display: none; }` : ''}
		${'thumbs' === type && 1 !== num(thumbs?.activeScale, 1) ? `${bulletSl('-active')}{ transform: scale(${num(thumbs.activeScale, 1)}); transform-origin: center; }` : ''}
	`;
}

const getBoxCSS = (box = {}) => ['top', 'right', 'bottom', 'left'].map(side => `${side}: ${cssValue(box?.[side], 'auto')};`).join(' ');

// A custom-placed strip may not run past the far edge: cap it at the wrapper minus its own left/right offsets
const offset = v => {
	const value = cssValue(v);
	return value && 'auto' !== value ? `(${value})` : '0px';
}
const getCapCSS = (box = {}) => `max-width: calc(100% - ${offset(box?.left)} - ${offset(box?.right)});`;

// Room an overflowing strip leaves for an arrow group on the same outside edge (arrows' row = 2 buttons + 8px gap, then the 12px gutter)
const getRoomCSS = (layout, navSize, isNavOn) => {
	const { navPos, navEdge, navInside, pagEdge, pagWithNav } = layout;
	const room = { left: '0px', right: '0px' };
	if (isNavOn && pagEdge && navEdge === pagEdge && !navInside && !pagWithNav) {
		const side = navPos.endsWith('-left') ? 'left' : navPos.endsWith('-right') ? 'right' : null;
		side && (room[side] = `calc(${navSize} * 2 + 20px)`);
	}
	return `--bicb-pag-room-left: ${room.left}; --bicb-pag-room-right: ${room.right};`;
}

const getThumbVars = (thumbs = {}) => [
	isValidCSS('--bicb-thumb-w', thumbs?.width),
	isValidCSS('--bicb-thumb-h', thumbs?.height),
	isValidCSS('--bicb-thumb-gap', thumbs?.gap)
].join(' ').trim();

const getControlsCSS = ({ selector = '.bicbSlider', navigation = {}, pagination = {}, pagination2: pag2Option, isNavigation = true, isPagination = true } = {}) => {
	const layouts = {
		desktop: getControlsLayout({ navigation, pagination, isNavigation, isPagination }),
		mobile: getControlsLayout({ navigation, pagination, isNavigation, isPagination, device: 'mobile' })
	};
	layouts.tablet = layouts.desktop;
	const layout = layouts.desktop;
	const { hasNav, hasPag, navStyle, navPos, pagType, pagPos, pagDynamic } = layout;

	const pagination2 = pag2Option || pagination?.pagination2 || {};
	const pag2 = getPagination2Layout({ pagination2 });

	if (!hasNav && !hasPag && !pag2) {
		return '';
	}

	const { inDesktop: navDesk = true, inTablet: navTab = true, inMobile: navMob = true, size: rawNavSize, iconSize = '25px', colors = {}, hoverColors = {}, nextColors = {}, nextHoverColors = {}, borderWidth, splitGap, customPosition: navCustom = {} } = navigation || {};
	const { inDesktop: pagDesk = true, inTablet: pagTab = true, inMobile: pagMob = true, size: rawPagSize, colors: pagColors = {}, border = {}, customPosition: pagCustom = {}, thumbs, tabsSubtitle } = pagination || {};

	// An emptied size control would otherwise produce `calc( + 16px)`
	const navSize = cssValue(rawNavSize, '40px');
	const pagSize = cssValue(rawPagSize, '12px');
	const isNumBox = !!(pagColors?.bg || pagColors?.activeBg);
	const pagHeightFor = device => getPagHeight(layouts[device].pagType, pagSize, { thumbs: getDeviceThumbs(thumbs, device), subtitle: tabsSubtitle, isBox: isNumBox });
	const pagWidthFor = device => getPagWidth(layouts[device].pagType, pagSize, { thumbs: getDeviceThumbs(thumbs, device) });
	const isBordered = 'circle' === navStyle || 'square' === navStyle;
	const radius = 'circle' === navStyle ? '50%' : 'square' === navStyle ? '8px' : '0';

	// Child combinators so a carousel nested in a slide keeps its own controls
	const navSl = `${selector} > .bicbSliderNav`;
	const btnSl = (suffix = '') => `${navSl} > .bicbSliderNavPrev${suffix}, ${navSl} > .bicbSliderNavNext${suffix}`;
	const pagSl = (suffix = '') => `${selector} > .bicbSliderPagination${suffix}, ${navSl} > .bicbSliderPagination${suffix}`;
	const pag2Sl = (suffix = '') => `${selector} > .bicbSliderPagination2${suffix}`;

	// Second pagination: its own size and colours on its element (the shared scss reads the same variables)
	const { inDesktop: pag2Desk = true, inTablet: pag2Tab = true, inMobile: pag2Mob = true, size: rawPag2Size, colors: pag2Colors = {}, border: pag2Border = {}, customPosition: pag2Custom = {}, thumbs: pag2Thumbs, tabsSubtitle: pag2Subtitle } = pagination2 || {};
	const pag2Size = cssValue(rawPag2Size, '14px');
	const isNum2Box = !!(pag2Colors?.bg || pag2Colors?.activeBg);
	const secondFor = (device, isOn) => pag2 ? { layout: pag2, height: getPagHeight(pag2.type, pag2Size, { thumbs: getDeviceThumbs(pag2Thumbs, device), subtitle: pag2Subtitle, isBox: isNum2Box }), width: getPagWidth(pag2.type, pag2Size, { thumbs: getDeviceThumbs(pag2Thumbs, device) }), isOn } : null;

	// Visibility per device; Show On Desktop is new, so it is on unless saved off
	const visible = {
		desktop: { nav: false !== navDesk, pag: false !== pagDesk, pag2: false !== pag2Desk },
		tablet: { nav: false !== navTab, pag: false !== pagTab, pag2: false !== pag2Tab },
		mobile: { nav: false !== navMob, pag: false !== pagMob, pag2: false !== pag2Mob }
	};
	const reserve = device => {
		const { nav, pag, pag2: isPag2On } = visible[device];
		const room = hasPag ? ` ${getRoomCSS(layouts[device], navSize, hasNav && nav)}` : '';
		return `${getReserve(layouts[device], navSize, pagHeightFor(device), hasNav && nav, hasPag && pag, pagWidthFor(device), secondFor(device, isPag2On))}${room}`;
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
	const isOff = (key, flags) => flags.some(flag => false === flag) && key;
	const navHides = hasNav && isOff('nav', [navDesk, navTab, navMob]);
	const pagHides = hasPag && isOff('pag', [pagDesk, pagTab, pagMob]);
	const pag2Hides = !!pag2 && isOff('pag2', [pag2Desk, pag2Tab, pag2Mob]);

	// Restating `display` beats Swiper's lock/disabled hiding, so those states are restated after it
	const displayCSS = device => {
		const { nav, pag, pag2: isPag2On } = visible[device];
		return `
			${navHides ? `${btnSl()}{ display: ${nav ? 'inline-flex' : 'none'}; } ${btnSl('.swiper-button-lock')}{ display: none; }` : ''}
			${pagHides ? `${pagSl()}{ display: ${pag ? 'flex' : 'none'}; } ${pagSl('.swiper-pagination-lock')}, ${pagSl('.swiper-pagination-disabled')}{ display: none; }` : ''}
			${pag2Hides ? `${pag2Sl()}{ display: ${isPag2On ? 'flex' : 'none'}; } ${pag2Sl('.swiper-pagination-lock')}{ display: none; }` : ''}
		`;
	};

	// Everything else that can change per device, as { key: css }; a device only restates the parts that differ from the one it inherits
	const deviceParts = device => {
		const lay = layouts[device];
		const isMobileType = lay.pagType !== pagType;
		const navBox = getDeviceBox(navCustom, device);
		const pagBox = getDeviceBox(pagCustom, device);
		const pag2Box = getDeviceBox(pag2Custom, device);

		return {
			reserve: `${selector}{ ${reserve(device)} }`,
			split: hasNav && 'center-split' === navPos ? `${selector}{ ${isValidCSS('--bicb-nav-split-gap', getDeviceValue(splitGap, device) || '120px')} }` : '',
			navBox: hasNav && 'custom' === navPos ? `${navSl}{ ${getBoxCSS(navBox)} }` : '',
			pagBox: hasPag && 'custom' === pagPos ? `${selector} > .bicbSliderPagination{ ${getBoxCSS(pagBox)} ${getCapCSS(pagBox)} }` : '',
			pag2Box: pag2 && 'custom' === pag2.position ? `${pag2Sl()}{ ${getBoxCSS(pag2Box)} ${getCapCSS(pag2Box)} }` : '',
			thumbs: hasPag && 'thumbs' === lay.pagType ? `${pagSl()}{ ${getThumbVars(getDeviceThumbs(thumbs, device))} }` : '',
			thumbs2: pag2 && 'thumbs' === pag2.type ? `${pag2Sl()}{ ${getThumbVars(getDeviceThumbs(pag2Thumbs, device))} }` : '',
			// The mobile fallback type needs its own look (borders, scale, thumb vars)
			mobileLook: hasPag && isMobileType ? `
				${['bullets', 'pills'].includes(lay.pagType) ? `${pagSl(' > .swiper-pagination-bullet')}{ ${getBorderCSS(border || {})} }` : ''}
				${getPagLookCSS(pagSl, pagination, lay.pagType, lay.pagDynamic, true)}
			` : ''
		};
	};

	const parts = Object.fromEntries(DEVICES.map(device => [device, deviceParts(device)]));
	const changed = (device, prev) => Object.keys(parts[device]).filter(key => parts[device][key] !== parts[prev][key]).map(key => parts[device][key]).join(' ');
	const tabletCSS = changed('tablet', 'desktop');
	// Mobile compares with what is in force on tablet (the tablet part when it was restated, else desktop's, which is the same string)
	const mobileCSS = changed('mobile', 'tablet');
	const hides = navHides || pagHides || pag2Hides;

	return `
		${selector}{
			${navVars}
			${pagVars}
			${reserve('desktop')}
		}

		${hasNav ? `
			${btnSl('.swiper-button-disabled')}{ opacity: .35; cursor: default; }
			${parts.desktop.navBox}
			${nextVars ? `${navSl} > .bicbSliderNavNext{ ${nextVars} }` : ''}
		` : ''}

		${hasPag ? `
			${parts.desktop.pagBox}
			${['bullets', 'pills'].includes(pagType) ? `${pagSl(' > .swiper-pagination-bullet')}{ ${getBorderCSS(border || {})} }` : ''}
			${getPagLookCSS(pagSl, pagination, pagType, pagDynamic, true)}
		` : ''}

		${pag2 ? `
			${pag2Sl()}{
				${isValidCSS('--bicb-pag-size', pag2Size)}
				${isValidCSS('--bicb-pag-color', pag2Colors?.color)}
				${isValidCSS('--bicb-pag-active', pag2Colors?.activeColor)}
			}
			${parts.desktop.pag2Box}
			${['bullets', 'pills'].includes(pag2.type) ? `${pag2Sl(' > .swiper-pagination-bullet')}{ ${getBorderCSS(pag2Border || {})} }` : ''}
			${getPagLookCSS(pag2Sl, pagination2, pag2.type, false, false)}
		` : ''}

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
