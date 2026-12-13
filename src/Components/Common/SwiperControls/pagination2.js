/**
	* Second pagination + counter roll
	*
	* Swiper drives one pagination only, so the optional second one (usually a fraction counter beside the bullets) is a light
	* renderer synced to the same instance. It writes Swiper's own class names, so SwiperControls.scss styles both alike.
	* Frontend-safe: no imports.
	*
	* bindPagination2( swiper, getEl, { type, clickable, renderBullet, roll, wrapFraction } ) => render( force ) (Function)
	* @param swiper: the instance, from onBeforeInit (Object)
	* @param getEl: returns the `.bicbSliderPagination2` element (Function)
	* @param type: 'bullets' | 'pills' | 'numbers' | 'tabs' | 'thumbs' | 'fraction' | 'progressbar' (String)
	* @param renderBullet: (index, className) => HTML string, called with `this` = swiper (Function)
	*
	* fractionHTML( currentClass, totalClass, { wrap, roll } ) => HTML string for both paginations
	* rollNumber( el ) => rolls the visible counter of a fraction to Swiper's current value
	* scrollToActive( el ) => scrolls a scrolling thumbs/tabs strip so the active item sits in its middle
	* watchOverflow( swiper, getEl ) => toggles `.isOverflow` on a horizontal strip while its items are wider than it (it then scrolls), and keeps the active item in view
	*/

const BULLET_TYPES = ['bullets', 'pills', 'numbers', 'tabs', 'thumbs'];
const ACTIVE = 'swiper-pagination-bullet-active';

export const pad = n => String(n).padStart(2, '0');

const prefersReducedMotion = () => 'undefined' !== typeof window && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// Swiper writes the current number into `currentClass`; with `roll` that span is visually hidden and a sibling shows the rolling copy
export const fractionHTML = (currentClass, totalClass, { wrap = false, roll = false } = {}) => {
	const current = roll ? `<span class="${currentClass} bicbSliderPaginationSrc"></span><span class="bicbSliderPaginationCurrent" aria-hidden="true"></span>` : `<span class="${currentClass}"></span>`;
	const inner = `${current}<span class="bicbSliderPaginationDivider">/</span><span class="${totalClass}"></span>`;

	return wrap ? `<span class="bicbSliderPaginationFraction">${inner}</span>` : inner;
}

export const rollNumber = el => {
	const src = el?.querySelector('.bicbSliderPaginationSrc');
	const view = el?.querySelector('.bicbSliderPaginationCurrent');
	if (!src || !view) {
		return;
	}

	const value = src.textContent;
	const prev = view.dataset.value;
	if (prev === value) {
		return;
	}
	view.dataset.value = value;

	// First paint and reduced motion show the number without the roll
	if (!prev || prefersReducedMotion()) {
		view.textContent = value;
		return;
	}

	// Up when the number grows, down when it shrinks; both lines stay in the box and slide by one line
	const isUp = Number(value) >= Number(prev);
	const span = document.createElement('span');
	span.className = `bicbSliderPaginationRoll ${isUp ? 'isUp' : 'isDown'}`;
	[isUp ? prev : value, isUp ? value : prev].forEach(text => {
		const line = document.createElement('span');
		line.textContent = text;
		span.appendChild(line);
	});
	view.replaceChildren(span);
}

export const scrollToActive = el => {
	const active = el?.querySelector(':scope > .swiper-pagination-bullet-active');
	if (!active || (el.scrollWidth <= el.clientWidth && el.scrollHeight <= el.clientHeight)) {
		return;
	}
	el.scrollTo({
		left: active.offsetLeft - (el.clientWidth - active.offsetWidth) / 2,
		top: active.offsetTop - (el.clientHeight - active.offsetHeight) / 2,
		behavior: prefersReducedMotion() ? 'auto' : 'smooth'
	});
}

// Measured from the first to the last item, so a right-aligned row spilling past its start edge (which scrollWidth misses) counts too
const isOverflowing = el => {
	const first = el.firstElementChild;
	const last = el.lastElementChild;
	if (!first || !last) {
		return false;
	}
	const style = window.getComputedStyle(el);
	const room = el.clientWidth - (parseFloat(style.paddingLeft) || 0) - (parseFloat(style.paddingRight) || 0);
	const span = last.getBoundingClientRect().right - first.getBoundingClientRect().left;

	return span > room + 1;
}

// Only toggles when the state flips: with the class on the strip scrolls, and its scrollWidth still includes the items
export const watchOverflow = (swiper, getEl) => {
	let observer = null;

	const update = () => {
		const el = getEl();
		if (!el || !swiper || swiper.destroyed) {
			return;
		}
		const isOver = isOverflowing(el);
		if (isOver !== el.classList.contains('isOverflow')) {
			el.classList.toggle('isOverflow', isOver);
		}
		isOver && scrollToActive(el);
	};

	swiper.on('init', () => {
		const el = getEl();
		update();
		if (el && 'undefined' !== typeof window && window.ResizeObserver) {
			observer = new window.ResizeObserver(() => window.requestAnimationFrame(update));
			observer.observe(el);
			// Thumbnails and web fonts can change the items' width after init
			el.firstElementChild && observer.observe(el.firstElementChild);
		}
	});
	swiper.on('paginationUpdate slideChange resize', () => update());
	swiper.on('destroy', () => observer?.disconnect());

	return update;
}

// Same count and index Swiper's pagination uses, so both paginations agree
const getState = swiper => {
	const { params = {} } = swiper;
	const perGroup = params.slidesPerGroup || 1;
	const length = swiper.virtual && params.virtual?.enabled ? swiper.virtual.slides.length : swiper.slides?.length || 0;

	if (params.loop) {
		return { total: Math.ceil(length / perGroup), current: 1 < perGroup ? Math.floor(swiper.realIndex / perGroup) : swiper.realIndex || 0 };
	}
	return { total: swiper.snapGrid?.length || 0, current: undefined !== swiper.snapIndex ? swiper.snapIndex : swiper.activeIndex || 0 };
}

export const bindPagination2 = (swiper, getEl, { type = 'fraction', clickable = true, renderBullet, roll = false, wrapFraction = false, scroll = false } = {}) => {
	const isBullets = BULLET_TYPES.includes(type);

	const render = (force = false) => {
		const el = getEl();
		if (!el || !swiper || swiper.destroyed) {
			return;
		}

		const { total, current } = getState(swiper);
		el.classList.toggle('swiper-pagination-lock', !!swiper.isLocked);

		if (isBullets) {
			if (force || el.dataset.total !== String(total)) {
				el.innerHTML = Array.from({ length: total }, (_, i) => renderBullet.call(swiper, i, 'swiper-pagination-bullet')).join('');
				el.dataset.total = String(total);
			}
			Array.from(el.children).forEach((bullet, i) => {
				bullet.classList.toggle(ACTIVE, i === current);
				i === current ? bullet.setAttribute('aria-current', 'true') : bullet.removeAttribute('aria-current');
			});
			scroll && scrollToActive(el);
			return;
		}

		if ('fraction' === type) {
			if (force || !el.querySelector('.swiper-pagination-current')) {
				el.innerHTML = fractionHTML('swiper-pagination-current', 'swiper-pagination-total', { wrap: wrapFraction, roll });
			}
			el.querySelector('.swiper-pagination-current').textContent = pad(current + 1);
			el.querySelector('.swiper-pagination-total').textContent = pad(total);
			roll && rollNumber(el);
			return;
		}

		if ('progressbar' === type) {
			if (!el.firstElementChild) {
				el.innerHTML = '<span class="swiper-pagination-progressbar-fill"></span>';
			}
			const fill = el.firstElementChild;
			fill.style.transform = `translate3d(0,0,0) scaleX(${total ? (current + 1) / total : 0}) scaleY(1)`;
			fill.style.transitionDuration = `${swiper.params?.speed || 0}ms`;
		}
	};

	const onClick = e => {
		const el = getEl();
		const bullet = e.target?.closest?.('.swiper-pagination-bullet');
		if (!el || !bullet || bullet.parentElement !== el || swiper.destroyed) {
			return;
		}
		e.preventDefault();

		const index = Array.from(el.children).indexOf(bullet) * (swiper.params?.slidesPerGroup || 1);
		if (swiper.params?.loop) {
			swiper.realIndex !== index && swiper.slideToLoop(index);
		} else {
			swiper.slideTo(index);
		}
	};

	swiper.on('init', () => {
		const el = getEl();
		if (el && isBullets && clickable) {
			el.classList.add('swiper-pagination-clickable');
			el.addEventListener('click', onClick);
		}
		render(true);
	});
	swiper.on('slideChange snapIndexChange realIndexChange lock unlock', () => render());
	swiper.on('snapGridLengthChange slidesLengthChange', () => render(true));
	swiper.on('destroy', () => getEl()?.removeEventListener('click', onClick));

	return render;
}
