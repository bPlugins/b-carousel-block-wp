/**
	* useSwiperControls Hook
	*
	* Binds arrows and pagination that live OUTSIDE `.swiper` (siblings inside a `.bicbSlider` wrapper) to a swiper/react instance.
	* Frontend-safe: imports only react and bpl-tools/utils.
	*
	* @param navigation: resolved carouselOptions.navigation (Object)
	* @param pagination: resolved carouselOptions.pagination (Object)
	* @param pagination2 (optional): resolved carouselOptions.pagination2, the second pagination; defaults to the one resolveControls links to `pagination` (Object)
	* @param isNavigation: arrows on/off (Boolean)
	* @param isPagination: pagination on/off (Boolean)
	* @param items (optional): carousel items; tabs/numbers read item.title || item.caption, thumbs read item.thumbnail.url || item.image.url with alt item.title || item.image.alt || item.thumbnail.alt (Array)
	* @param autoplay (optional): autoplay is running (Boolean|Object with `enabled`)
	* @param labels (optional): { prev, next, prevAria, nextAria, goTo: 'Go to slide %d', slide: 'Slide %d' } (Object)
	*
	* navigation.labels { prev, next } override the text-style wording.
	*
	* @returns { wrapperClass, swiperProps, controls, remountKey }
	*/

import { useEffect, useMemo, useRef, useState } from 'react';
import { __ } from '@wordpress/i18n'; // wp-i18n is a view-script dependency, with the plugin's translations loaded

import { sanitizeURL } from '../../../../../bpl-tools/utils/common';
import { mobileBreakpoint } from '../../../../../bpl-tools/utils/data';
import { camelClass, getControlsLayout, getMobilePagType, getPagination2Layout } from './resolveControls';
import { bindPagination2, fractionHTML, pad, rollNumber, scrollToActive, watchOverflow } from './pagination2';

const BULLET_TYPES = ['bullets', 'pills', 'numbers', 'tabs', 'thumbs'];

// Strips whose items can outgrow the row; they scroll once they do
const OVERFLOW_TYPES = ['thumbs', 'tabs', 'numbers'];

const MOBILE_QUERY = mobileBreakpoint.replace(/^@media\s+/, '');
const matchMobile = win => !!win?.matchMedia?.(MOBILE_QUERY).matches;

// Built per call, so the translations are read once they are loaded
const getDefaultLabels = () => ({
	prev: __('Prev', 'b-carousel-block'),
	next: __('Next', 'b-carousel-block'),
	prevAria: __('Previous slide', 'b-carousel-block'),
	nextAria: __('Next slide', 'b-carousel-block'),
	/* translators: %d: Slide number. */
	goTo: __('Go to slide %d', 'b-carousel-block'),
	/* translators: %d: Slide number. */
	slide: __('Slide %d', 'b-carousel-block')
});

// Screen readers hear which bullet is the current slide (Swiper only toggles a class)
const markCurrent = el => el && Array.from(el.children).forEach(bullet => {
	bullet.classList.contains('swiper-pagination-bullet-active') ? bullet.setAttribute('aria-current', 'true') : bullet.removeAttribute('aria-current');
});

// Bullets are HTML strings handed to Swiper, so labels must be plain text
const escapeText = (value = '') => String(value)
	.replace(/<[^>]*>/g, '')
	.replace(/&/g, '&amp;')
	.replace(/</g, '&lt;')
	.replace(/>/g, '&gt;')
	.replace(/"/g, '&quot;')
	.replace(/'/g, '&#39;')
	.trim();

const getLabel = item => item?.title || item?.caption || '';
// Thumbs pagination: the item's own thumbnail first (the only option for Custom Blocks items), then the slide image
const getThumb = item => item?.thumbnail?.url || item?.image?.url || '';
const getThumbAlt = item => item?.title || item?.image?.alt || item?.thumbnail?.alt || '';
// Rich tabs: the caption becomes a second line under the title (only when both exist)
const getSubtitle = item => item?.title && item?.caption && item.caption !== item.title ? item.caption : '';

// One bullet's HTML; `this` is the swiper. `opts` = { type, tabsStyle, tabsSubtitle, clickable } of the pagination being drawn
// A pagination that can't be clicked draws plain spans: no focus stop or "Go to slide" label for a control that does nothing
function bulletHTML(index, className, items, opts, labels) {
	const perGroup = this?.params?.slidesPerGroup || 1;
	const item = items[index * perGroup] || {};
	const n = index + 1;
	const goTo = escapeText(labels.goTo.replace('%d', n));
	const label = escapeText(getLabel(item));
	const isButton = false !== opts.clickable;
	const tag = isButton ? 'button' : 'span';
	const attrs = isButton ? ` type="button" aria-label="${label ? `${goTo}: ${label}` : goTo}"` : '';
	const el = (extra, inner = '') => `<${tag}${attrs} class="${className}${extra}">${inner}</${tag}>`;

	switch (opts.type) {
		case 'pills':
			return el(' bicbSliderPaginationPill');
		case 'numbers':
			return el(' bicbSliderPaginationNumber', pad(n));
		case 'tabs': {
			const text = label || escapeText(labels.slide.replace('%d', n));
			const sub = opts.tabsSubtitle ? escapeText(getSubtitle(item)) : '';
			const isNumbered = 'numbered' === opts.tabsStyle;

			// The plain underline tab keeps its original look; the span caps a long label once the row scrolls
			if (!isNumbered && !sub) {
				return el(' bicbSliderPaginationTab', `<span class="bicbSliderPaginationTabName">${text}</span>`);
			}
			const num = isNumbered ? `<span class="bicbSliderPaginationTabNum" aria-hidden="true">${pad(n)}</span>` : '';
			const body = sub ? `<span class="bicbSliderPaginationTabText"><span class="bicbSliderPaginationTabLabel">${text}</span><span class="bicbSliderPaginationTabSub">${sub}</span></span>` : `<span class="bicbSliderPaginationTabLabel">${text}</span>`;
			return el(' bicbSliderPaginationTab', `${num}${body}`);
		}
		case 'thumbs': {
			const src = sanitizeURL(getThumb(item));
			const inner = src ? `<img src="${escapeText(src)}" alt="${escapeText(getThumbAlt(item))}" loading="lazy" draggable="false" />` : `<span>${pad(n)}</span>`;
			return el(' bicbSliderPaginationThumb', inner);
		}
		default:
			return el('');
	}
}

// The carousel may give each slide an accent (--bicb-accent); the paginations sit outside the slides, so copy the active slide's value onto them
const syncAccent = (swiper, els) => {
	const slide = swiper?.slides?.[swiper.activeIndex];
	if (!slide || 'undefined' === typeof window) {
		return;
	}
	const host = slide.style.getPropertyValue('--bicb-accent') ? slide : slide.querySelector('[style*="--bicb-accent"]') || slide;
	const accent = window.getComputedStyle(host).getPropertyValue('--bicb-accent').trim();

	els.forEach(el => {
		if (el) {
			accent ? el.style.setProperty('--bicb-accent', accent) : el.style.removeProperty('--bicb-accent');
		}
	});
}

const useSwiperControls = ({ navigation = {}, pagination = {}, pagination2: pag2Option, isNavigation = true, isPagination = true, items = [], autoplay = false, labels: customLabels = {} } = {}) => {
	const prevRef = useRef(null);
	const nextRef = useRef(null);
	const paginationRef = useRef(null);
	const pagination2Ref = useRef(null);
	const swiperRef = useRef(null);
	const pag2RenderRef = useRef(null);

	// renderBullet reads the latest items through a ref, so editing a title doesn't rebuild the Swiper params
	const itemsRef = useRef(items);
	itemsRef.current = Array.isArray(items) ? items : [];

	const pagination2 = pag2Option || pagination?.pagination2 || {};

	// pagination.mobileType swaps the type on phones; the media query is read from the document the carousel is in (the editor canvas is an iframe)
	const mobileType = isPagination ? getMobilePagType(pagination) : '';
	const [isMobile, setIsMobile] = useState(() => !!mobileType && 'undefined' !== typeof window && matchMobile(window));
	useEffect(() => {
		if (!mobileType) {
			return;
		}
		const win = paginationRef.current?.ownerDocument?.defaultView || prevRef.current?.ownerDocument?.defaultView || window;
		const query = win?.matchMedia?.(MOBILE_QUERY);
		if (!query) {
			return;
		}
		const onChange = () => setIsMobile(query.matches);
		onChange();
		query.addEventListener?.('change', onChange);
		return () => query.removeEventListener?.('change', onChange);
	}, [mobileType]);

	const layout = getControlsLayout({ navigation, pagination, isNavigation, isPagination, autoplay, device: mobileType && isMobile ? 'mobile' : 'desktop' });
	const { hasNav, hasPag, navStyle, navPos, navEdge, navInside, navOutside, pagType, pagPos, pagAlign, pagWithNav, pagSide, pagVertical, pagScroll, pagTabsStyle, pagDynamic, pagProgress, pagRoll } = layout;
	const { clickable = true, tabsSubtitle = false, useAccent = false } = pagination || {};

	const pag2 = getPagination2Layout({ pagination2, autoplay });
	const isAccent = (hasPag && useAccent) || (!!pag2 && !!pagination2.useAccent);

	// Read at bullet-render time, so restyling tabs redraws them without a new Swiper
	const pagOptsRef = useRef({});
	pagOptsRef.current = {
		main: { type: pagType, tabsStyle: pagTabsStyle, tabsSubtitle: !!tabsSubtitle, clickable: !!clickable },
		second: pag2 ? { type: pag2.type, tabsStyle: pag2.tabsStyle, tabsSubtitle: !!pagination2.tabsSubtitle, clickable: false !== pagination2.clickable } : {}
	};

	const navLabels = navigation?.labels || {};
	const labels = { ...getDefaultLabels(), ...(customLabels || {}), ...(navLabels.prev ? { prev: navLabels.prev } : {}), ...(navLabels.next ? { next: navLabels.next } : {}) };
	const labelsSig = JSON.stringify(labels);

	// Anything that changes the DOM Swiper bound to, or its pagination params, needs a fresh instance
	const pag2Key = pag2 ? `s-${pag2.type}${false === pagination2.clickable ? '' : 'c'}${pag2.progress ? 'ap' : ''}${pag2.roll ? 'r' : ''}` : '';
	// A progress bar in a left/right-center column runs top to bottom: Swiper scales its fill on Y instead of X
	const isPagBarColumn = 'progressbar' === pagType && ['left-center', 'right-center'].includes(pagPos);
	const remountKey = [hasNav ? 'n' : '', hasPag ? `p-${pagType}` : '', isPagBarColumn ? 'bc' : '', hasPag && pagVertical ? 'v' : '', pagWithNav ? 'wn' : '', clickable ? 'c' : '', pagDynamic ? 'd' : '', pagProgress ? 'ap' : '', pagRoll ? 'r' : '', pag2Key, isAccent ? 'ac' : ''].filter(Boolean).join('-') || 'none';

	const wrapperClass = [
		'bicbSlider',
		hasNav && 'hasNav',
		hasNav && camelClass('navStyle', navStyle),
		hasNav && camelClass('navPos', navPos),
		hasNav && navEdge && (navInside ? 'navInside' : 'navOutside'),
		hasNav && !navEdge && navOutside && 'navOutside',
		hasPag && 'hasPag',
		hasPag && camelClass('pagType', pagType),
		hasPag && camelClass('pagPos', pagPos),
		hasPag && !pagWithNav && !pagPos.endsWith('-center') && camelClass('pagAlign', pagAlign),
		hasPag && pagVertical && 'pagDirVertical',
		hasPag && pagSide && 'pagOutside',
		hasPag && pagScroll && 'pagScroll',
		hasPag && 'tabs' === pagType && 'underline' !== pagTabsStyle && camelClass('pagTabs', pagTabsStyle),
		pagProgress && 'pagAutoplayProgress',
		pag2 && 'hasPag2',
		pag2 && camelClass('pag2Type', pag2.type),
		pag2 && camelClass('pag2Pos', pag2.position),
		pag2 && !pag2.position.endsWith('-center') && camelClass('pag2Align', pag2.align),
		pag2?.vertical && 'pag2DirVertical',
		pag2?.side && 'pag2Outside',
		pag2?.scroll && 'pag2Scroll',
		pag2 && 'tabs' === pag2.type && 'underline' !== pag2.tabsStyle && camelClass('pag2Tabs', pag2.tabsStyle),
		pag2?.progress && 'pag2AutoplayProgress'
	].filter(Boolean).join(' ');

	const swiperProps = useMemo(() => {
		const renderBullet = function (index, className) {
			return bulletHTML.call(this, index, className, itemsRef.current, pagOptsRef.current.main, labels);
		};
		const renderBullet2 = function (index, className) {
			return bulletHTML.call(this, index, className, itemsRef.current, pagOptsRef.current.second, labels);
		};

		// el/prevEl/nextEl are null on the first render (refs attach at commit); null rather than undefined stops swiper/react drawing its own
		const paginationParam = hasPag ? {
			el: paginationRef.current || null,
			type: BULLET_TYPES.includes(pagType) ? 'bullets' : pagType,
			clickable: !!clickable,
			dynamicBullets: pagDynamic,
			...(isPagBarColumn ? { progressbarOpposite: true } : {}),
			...(BULLET_TYPES.includes(pagType) ? { renderBullet } : {}),
			...('fraction' === pagType ? {
				formatFractionCurrent: pad,
				formatFractionTotal: pad,
				// Progress and the counter roll need a box around the numbers; the plain fraction keeps its original markup
				renderFraction: (currentClass, totalClass) => fractionHTML(currentClass, totalClass, { wrap: pagProgress || pagRoll, roll: pagRoll })
			} : {})
		} : false;

		const props = {
			// addIcons: Swiper 12+ would add its own arrow SVG to buttons without one (the text-style arrows)
			navigation: hasNav ? { prevEl: prevRef.current || null, nextEl: nextRef.current || null, addIcons: false } : false,
			pagination: paginationParam,
			onBeforeInit: swiper => {
				swiperRef.current = swiper;
				const { params = {}, originalParams = {} } = swiper || {};

				// Swiper reads these on its 'init' event, which fires after beforeInit; all refs are attached by then
				if (hasNav && 'object' === typeof params.navigation && params.navigation) {
					params.navigation.prevEl = prevRef.current;
					params.navigation.nextEl = nextRef.current;
					if ('object' === typeof originalParams.navigation && originalParams.navigation) {
						originalParams.navigation.prevEl = prevRef.current;
						originalParams.navigation.nextEl = nextRef.current;
					}
				}
				if (hasPag && 'object' === typeof params.pagination && params.pagination) {
					params.pagination.el = paginationRef.current;
					if ('object' === typeof originalParams.pagination && originalParams.pagination) {
						originalParams.pagination.el = paginationRef.current;
					}
				}

				// Swiper rewrites the hidden number on every update; the visible copy rolls only when it changes
				if (pagRoll) {
					swiper.on('paginationUpdate', (_s, el) => rollNumber(el));
				}
				if (hasPag && BULLET_TYPES.includes(pagType)) {
					swiper.on('paginationUpdate', (_s, el) => markCurrent(el));
				}
				if (pagScroll) {
					swiper.on('paginationUpdate', (_s, el) => scrollToActive(el));
				}
				if (hasPag && !pagVertical && OVERFLOW_TYPES.includes(pagType)) {
					watchOverflow(swiper, () => paginationRef.current);
				}
				if (pag2) {
					pag2RenderRef.current = bindPagination2(swiper, () => pagination2Ref.current, { type: pag2.type, clickable: false !== pagination2.clickable, renderBullet: renderBullet2, roll: pag2.roll, wrapFraction: pag2.progress || pag2.roll, scroll: pag2.scroll });
					!pag2.vertical && OVERFLOW_TYPES.includes(pag2.type) && watchOverflow(swiper, () => pagination2Ref.current);
				}
				if (isAccent) {
					swiper.on('init slideChange', s => syncAccent(s, [paginationRef.current, pagination2Ref.current]));
				}
			}
		};

		if (pagProgress || pag2?.progress) {
			// Swiper reports time LEFT (1 → 0); CSS wants elapsed (0 → 1)
			props.onAutoplayTimeLeft = (_swiper, _time, progress) => {
				const elapsed = Math.min(1, Math.max(0, 1 - (Number(progress) || 0))).toFixed(3);
				pagProgress && paginationRef.current?.style.setProperty('--bicb-progress', elapsed);
				pag2?.progress && pagination2Ref.current?.style.setProperty('--bicb-progress', elapsed);
			};
		}

		return props;
	}, [remountKey, labelsSig]);

	// Swiper only builds bullets on init/slide-count change, so redraw when labels, thumbs or the tab style change in the editor
	const ITEM_TYPES = ['numbers', 'tabs', 'thumbs'];
	const needsItems = hasPag && ITEM_TYPES.includes(pagType);
	const needsItems2 = !!pag2 && ITEM_TYPES.includes(pag2.type);
	const itemSig = item => `${getLabel(item)}|${getThumb(item)}|${getThumbAlt(item)}|${getSubtitle(item)}`;
	const itemsSig = needsItems || needsItems2 ? `${JSON.stringify(pagOptsRef.current)}\n${itemsRef.current.map(itemSig).join('\n')}` : '';
	useEffect(() => {
		const swiper = swiperRef.current;
		if (!swiper || swiper.destroyed) {
			return;
		}
		if (needsItems && swiper.pagination?.el) {
			swiper.pagination.render();
			swiper.pagination.update();
			markCurrent(swiper.pagination.el);
		}
		needsItems2 && pag2RenderRef.current?.(true);
	}, [itemsSig]);

	const controls = { hasNav, hasPag, hasPag2: !!pag2, pagWithNav, navStyle, prevRef, nextRef, paginationRef, pagination2Ref, labels };

	return { wrapperClass, swiperProps, controls, remountKey };
}

export default useSwiperControls;
