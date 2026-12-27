import getAnimationCSS from './styles';

/**
 * Element animation player for the Custom Blocks source, shared by the frontend and the editor carousel.
 *
 * initAnimations(swiper) runs on Swiper's init: every slide gets data-bicb-state="idle" (IN paused at its first frame),
 * the visible slide(s) play IN, and on each slide change the newly visible slides play IN while the ones that left rest, then go back to idle.
 * Swiper/React owns the slides' className, so the state lives in a data attribute it never touches.
 *
 * previewAnimation(node, markup) replays one block's animation in the content modal on a throwaway copy of it.
 */

const styleId = 'bicbAnimationCSS';

// Everything a state change can restart
const animatedSelector = '[data-bicb-in]';

// A carousel inside the slide runs its own animations: skip what is in it, but not its wrapper, which belongs to this slide
const blockSelector = '.wp-block-bicb-carousel';
const isOwn = (root, el) => (el.parentElement?.closest(blockSelector) || null) === root.closest(blockSelector);

const isReducedMotion = win => !!win?.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// The stylesheet goes into the document that holds the carousel: the page, or the editor canvas iframe
const injectCSS = doc => {
	if (!doc?.head || doc.getElementById(styleId)) {
		return;
	}

	const style = doc.createElement('style');
	style.id = styleId;
	style.textContent = getAnimationCSS();
	doc.head.appendChild(style);
};

// The same keyframe can play again (a slide coming back, or a replay), so drop every animation, flush styles once and let the new state's rules start them fresh
const restart = root => {
	const els = [root, ...Array.from(root.querySelectorAll(animatedSelector)).filter(el => isOwn(root, el))];

	els.forEach(el => el.style.setProperty('animation-name', 'none'));
	void root.offsetWidth; // eslint-disable-line no-void -- Forces the style flush that restarts the animations
	els.forEach(el => el.style.removeProperty('animation-name'));
};

const setState = (slide, state) => {
	slide.setAttribute('data-bicb-state', state);
	restart(slide);
};

const toMs = value => {
	const number = parseFloat(value);

	return isNaN(number) ? 0 : (/[^m]s\s*$/.test(` ${value}`) ? number * 1000 : number);
};

// The slides on screen: the active one plus the rest of the view when several columns show
const getVisibleSlides = swiper => {
	const { slides = [], activeIndex = 0, params = {} } = swiper;
	const perView = 'number' === typeof params.slidesPerView ? params.slidesPerView : (swiper.slidesPerViewDynamic?.() || 1);

	return Array.from(slides).slice(activeIndex, activeIndex + Math.max(1, Math.ceil(perView)));
};

export const initAnimations = swiper => {
	if (!swiper?.el || swiper.bicbAnimations) {
		return;
	}
	swiper.bicbAnimations = true;

	injectCSS(swiper.el.ownerDocument);

	let current = [];
	const idleTimers = new WeakMap();

	// Slides that left stay at rest while they move away, then go back to idle: hidden at the IN's first frame, ready for their next turn
	const leave = slides => {
		const delay = (swiper.params?.speed || 0) + 50;

		slides.filter(slide => 'leave' !== slide.getAttribute('data-bicb-state')).forEach(slide => {
			setState(slide, 'leave');

			clearTimeout(idleTimers.get(slide));
			idleTimers.set(slide, setTimeout(() => {
				if (!current.includes(slide) && 'leave' === slide.getAttribute('data-bicb-state')) {
					setState(slide, 'idle');
				}
			}, delay));
		});
	};

	const update = () => {
		if (swiper.destroyed) {
			return;
		}

		const visible = getVisibleSlides(swiper);

		leave(current.filter(slide => !visible.includes(slide)));

		visible.filter(slide => !current.includes(slide) || 'in' !== slide.getAttribute('data-bicb-state')).forEach(slide => {
			clearTimeout(idleTimers.get(slide));
			setState(slide, 'in');
		});

		current = visible;
	};

	Array.from(swiper.slides || []).forEach(slide => setState(slide, 'idle'));
	update();

	swiper.on('slideChangeTransitionStart', update);

	// Slides added later (editor re-renders, loop rebuilds) start idle too
	swiper.on('slidesUpdated', () => {
		Array.from(swiper.slides || []).forEach(slide => !slide.hasAttribute('data-bicb-state') && setState(slide, 'idle'));
	});
};

let preview = null;

const stopPreview = () => {
	if (!preview) {
		return;
	}

	clearTimeout(preview.timer);
	preview.wrapper.remove();
	preview.node.style.visibility = preview.visibility;
	preview = null;
};

/**
 * Replays an animation on a copy of an editor block, laid over it, so the editable block itself is never restyled.
 *
 * @param node (required): The block's element in the canvas (Element)
 * @param markup (required): getAnimationMarkup() result (Object)
 */
export const previewAnimation = (node, markup) => {
	stopPreview();

	if (!node?.parentNode || !markup) {
		return;
	}

	const doc = node.ownerDocument;
	injectCSS(doc);

	const clone = node.cloneNode(true);
	[clone, ...clone.querySelectorAll('*')].forEach(el => ['id', 'data-block', 'contenteditable', 'tabindex'].forEach(name => el.removeAttribute(name)));
	clone.classList.remove('is-selected', 'is-highlighted', 'has-child-selected');
	clone.style.margin = '0';
	clone.style.width = '100%';

	Object.entries(markup.attrs).forEach(([name, value]) => clone.setAttribute(name, value));
	Object.entries(markup.vars).forEach(([name, value]) => clone.style.setProperty(name, value));

	// A sibling in the same parent keeps the parent's layout and descendant selectors, and shares the block's containing block for the offsets
	const wrapper = doc.createElement('div');
	wrapper.setAttribute('aria-hidden', 'true');
	Object.assign(wrapper.style, { position: 'absolute', left: `${node.offsetLeft}px`, top: `${node.offsetTop}px`, width: `${node.offsetWidth}px`, margin: '0', pointerEvents: 'none', zIndex: '30' });
	wrapper.appendChild(clone);

	preview = { node, wrapper, visibility: node.style.visibility, timer: null };
	node.style.visibility = 'hidden';
	node.parentNode.insertBefore(wrapper, node.nextSibling);

	setState(wrapper, 'in');

	const inTime = toMs(markup.vars['--bicb-in-delay']) + toMs(markup.vars['--bicb-in-dur']);
	const reduced = isReducedMotion(doc.defaultView);
	const current = preview;

	current.timer = setTimeout(() => preview === current && stopPreview(), (reduced ? 0 : inTime) + (reduced ? 400 : 600));
};
