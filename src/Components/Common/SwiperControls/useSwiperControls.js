/**
	* useSwiperControls Hook
	*
	* Binds arrows and pagination that live OUTSIDE `.swiper` (siblings inside a `.bicbSlider` wrapper) to a swiper/react instance.
	* Frontend-safe: imports only react and bpl-tools/utils.
	*
	* @param navigation: resolved carouselOptions.navigation (Object)
	* @param pagination: resolved carouselOptions.pagination (Object)
	* @param isNavigation: arrows on/off (Boolean)
	* @param isPagination: pagination on/off (Boolean)
	* @param items (optional): carousel items; a clickable bullet's accessible name ends with item.title || item.caption (Array)
	* @param labels (optional): { prevAria, nextAria, goTo: 'Go to slide %d' } (Object)
	*
	* @returns { wrapperClass, swiperProps, controls, remountKey }
	*/

import { useEffect, useMemo, useRef, useState } from 'react';
import { __ } from '@wordpress/i18n'; // wp-i18n is a view-script dependency, with the plugin's translations loaded

import { mobileBreakpoint } from '../../../../../bpl-tools/utils/data';
import { pairClasses } from '../../../utils/classNames';
import { camelClass, getControlsLayout, getMobilePagType } from './resolveControls';

const BULLET_TYPES = ['bullets', 'pills'];

const MOBILE_QUERY = mobileBreakpoint.replace(/^@media\s+/, '');
const matchMobile = win => !!win?.matchMedia?.(MOBILE_QUERY).matches;

// Built per call, so the translations are read once they are loaded
const getDefaultLabels = () => ({
	prevAria: __('Previous slide', 'b-carousel-block'),
	nextAria: __('Next slide', 'b-carousel-block'),
	/* translators: %d: Slide number. */
	goTo: __('Go to slide %d', 'b-carousel-block')
});

const pad = n => String(n).padStart(2, '0');

// Screen readers hear which bullet is the current slide (Swiper only toggles a class)
const markCurrent = el => el && Array.from(el.children).forEach(bullet => {
	bullet.classList.contains('swiper-pagination-bullet-active') ? bullet.setAttribute('aria-current', 'true') : bullet.removeAttribute('aria-current');
});

// Bullets are HTML strings handed to Swiper, so labels must be plain text
const escapeText = (value = '') => String(value)
	.replace(/<[^>]*>/g, '')
	.replace(/&(?!(?:#\d+|#x[\da-f]+|[a-z][a-z\d]*);)/gi, '&amp;') // Captions are saved as HTML: an entity they already hold stays as it is
	.replace(/</g, '&lt;')
	.replace(/>/g, '&gt;')
	.replace(/"/g, '&quot;')
	.replace(/'/g, '&#39;')
	.trim();

const getLabel = item => item?.title || item?.caption || '';

// One bullet's HTML. A pagination that can't be clicked draws plain spans: no focus stop or "Go to slide" label for a control that does nothing
const bulletHTML = (index, className, item, { type, clickable, goTo }) => {
	const classes = `${className}${'pills' === type ? ' bicbSliderPaginationPill' : ''}`;

	if (!clickable) {
		return `<span class="${classes}"></span>`;
	}

	const text = escapeText(goTo.replace('%d', index + 1));
	const label = escapeText(getLabel(item));

	return `<button type="button" aria-label="${label ? `${text}: ${label}` : text}" class="${classes}"></button>`;
}

const fractionHTML = (currentClass, totalClass) => `<span class="${currentClass}"></span><span class="bicbSliderPaginationDivider">/</span><span class="${totalClass}"></span>`;

const useSwiperControls = ({ navigation = {}, pagination = {}, isNavigation = true, isPagination = true, items = [], labels: customLabels = {} } = {}) => {
	const prevRef = useRef(null);
	const nextRef = useRef(null);
	const paginationRef = useRef(null);

	// renderBullet reads the latest items through a ref, so editing a caption doesn't rebuild the Swiper params
	const itemsRef = useRef(items);
	itemsRef.current = Array.isArray(items) ? items : [];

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

	const { hasNav, hasPag, navStyle, navPos, navEdge, navInside, navOutside, pagType, pagPos, pagAlign, pagSide, pagVertical } = getControlsLayout({ navigation, pagination, isNavigation, isPagination, device: mobileType && isMobile ? 'mobile' : 'desktop' });
	const { clickable = true } = pagination || {};

	const labels = { ...getDefaultLabels(), ...(customLabels || {}) };
	const labelsSig = JSON.stringify(labels);

	const isBullets = BULLET_TYPES.includes(pagType);
	// A progress bar in a left/right-center column runs top to bottom: Swiper scales its fill on Y instead of X
	const isPagBarColumn = 'progressbar' === pagType && ['left-center', 'right-center'].includes(pagPos);
	// Anything that changes the DOM Swiper bound to, or its pagination params, needs a fresh instance
	const remountKey = [hasNav ? 'n' : '', hasPag ? `p-${pagType}` : '', isPagBarColumn ? 'bc' : '', hasPag && pagVertical ? 'v' : '', clickable ? 'c' : ''].filter(Boolean).join('-') || 'none';

	const wrapperClass = pairClasses([
		'bicbSlider',
		hasNav && 'hasNav',
		hasNav && camelClass('navStyle', navStyle),
		hasNav && camelClass('navPos', navPos),
		hasNav && navEdge && navInside && 'navInside',
		hasNav && navOutside && 'navOutside',
		hasPag && 'hasPag',
		hasPag && camelClass('pagType', pagType),
		hasPag && camelClass('pagPos', pagPos),
		hasPag && !pagPos.endsWith('-center') && camelClass('pagAlign', pagAlign),
		hasPag && pagVertical && 'pagDirVertical',
		hasPag && pagSide && 'pagOutside'
	]);

	const swiperProps = useMemo(() => {
		// el/prevEl/nextEl are null on the first render (refs attach at commit); null rather than undefined stops swiper/react drawing its own
		const paginationParam = hasPag ? {
			el: paginationRef.current || null,
			type: isBullets ? 'bullets' : pagType,
			clickable: !!clickable,
			...(isPagBarColumn ? { progressbarOpposite: true } : {}),
			...(isBullets ? { renderBullet: (index, className) => bulletHTML(index, className, itemsRef.current[index], { type: pagType, clickable: !!clickable, goTo: labels.goTo }) } : {}),
			...('fraction' === pagType ? { formatFractionCurrent: pad, formatFractionTotal: pad, renderFraction: fractionHTML } : {})
		} : false;

		return {
			// addIcons: Swiper 12+ would add its own arrow SVG to buttons without one
			navigation: hasNav ? { prevEl: prevRef.current || null, nextEl: nextRef.current || null, addIcons: false } : false,
			pagination: paginationParam,
			onBeforeInit: swiper => {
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

				if (hasPag && isBullets) {
					swiper.on('paginationUpdate', (_s, el) => markCurrent(el));
				}
			}
		};
	}, [remountKey, labelsSig]);

	const controls = { hasNav, hasPag, prevRef, nextRef, paginationRef, labels };

	return { wrapperClass, swiperProps, controls, remountKey };
}

export default useSwiperControls;
