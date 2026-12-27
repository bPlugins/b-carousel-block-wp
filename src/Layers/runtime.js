import './layers.scss';

/**
 * Layer runtime for the Custom Blocks source, shared by the frontend and the editor carousel.
 *
 * initLayers(swiper) runs on Swiper's init:
 *   click actions: [data-bicb-action=next|prev|goto] (+ data-bicb-goto, a 0-based slide index) navigate the carousel on click, and on Enter/Space when the block is a role="button"
 * The Outline style is plain CSS in layers.scss.
 */

const blockSelector = '.wp-block-bicb-carousel';

const navigate = (swiper, el) => {
	const action = el.getAttribute('data-bicb-action');

	if ('next' === action) {
		swiper.slideNext();
	} else if ('prev' === action) {
		swiper.slidePrev();
	} else if ('goto' === action) {
		const count = swiper.slides?.length || 0; // Swiper 11's loop reorders the slides instead of cloning them
		const index = Math.min(Math.max(0, parseInt(el.getAttribute('data-bicb-goto'), 10) || 0), Math.max(0, count - 1));

		swiper.params?.loop ? swiper.slideToLoop(index) : swiper.slideTo(index);
	}
};

const initActions = swiper => {
	const { el: root } = swiper;

	const getActionEl = target => {
		// Clicks inside a nested carousel are its own
		if (target?.closest?.(blockSelector) !== root.closest(blockSelector)) {
			return null;
		}

		const el = target?.closest?.('[data-bicb-action]');

		return el && root.contains(el) ? el : null;
	};

	const onClick = e => {
		const el = getActionEl(e.target);

		// A drag that ends on the block isn't a click; a real link inside the block keeps working
		if (!el || false === swiper.allowClick) {
			return;
		}

		const link = e.target.closest('a[href]');
		if (link && el.contains(link) && !/^#/.test(link.getAttribute('href'))) {
			return;
		}

		link && e.preventDefault();
		navigate(swiper, el);
	};

	const onKeyDown = e => {
		const el = getActionEl(e.target);

		if (!el || el !== e.target || 'button' !== el.getAttribute('role') || !['Enter', ' ', 'Spacebar'].includes(e.key)) {
			return;
		}

		e.preventDefault();
		navigate(swiper, el);
	};

	root.addEventListener('click', onClick);
	root.addEventListener('keydown', onKeyDown);

	return () => {
		root.removeEventListener('click', onClick);
		root.removeEventListener('keydown', onKeyDown);
	};
};

export const initLayers = swiper => {
	if (!swiper?.el || swiper.bicbLayers) {
		return;
	}
	swiper.bicbLayers = true;

	const cleanup = initActions(swiper);

	swiper.on('destroy', cleanup);
};
