import getAnimationMarkup from '../Animation/markup';
import { getEffect } from '../Animation/presets';

/**
 * Element animations of the Image source.
 *
 * The carousel-wide `imageAnimation` and each item's own `animation` share one shape:
 *   { image: { in }, caption: { in } }, with in = { effect, duration, delay } as in bicbAnimation.
 * An item IN with an effect (or 'none', which turns it off) replaces the carousel's. Other keys (saved by the Premium version) are kept but ignored.
 * Slide.js puts the resulting data attributes and CSS vars on the figure and the caption text, so src/Animation/runtime.js plays them like block animations.
 */

const targets = ['image', 'caption'];

// An item effect this version can't play (e.g. a Premium one) falls back to the carousel's instead of leaving the item still
const isUsable = effect => 'none' === effect || !!getEffect(effect);
const resolveTarget = (defaults = {}, own = {}) => ({ in: isUsable(own?.in?.effect) ? own.in : defaults?.in });

// Data attributes plus a style object of CSS vars, ready to spread on a React element; empty when the target has nothing to play
const toProps = markup => markup ? { ...markup.attrs, style: markup.vars } : {};

/**
 * Animation props for one image item.
 *
 * @param attributes (required): Carousel attributes (Object)
 * @param carousel (required): The item (Object)
 * @returns { image, caption } props, each {} when there is nothing to play (Object)
 */
export const getImageAnimationProps = (attributes, carousel) => {
	const { imageAnimation = {} } = attributes;
	const own = carousel?.animation || {};

	return Object.fromEntries(targets.map(key => [key, toProps(getAnimationMarkup(resolveTarget(imageAnimation?.[key], own?.[key])))]));
};

/**
 * Whether an image carousel needs the animation runtime: any effect on the carousel or an item. The editor always runs it, so animations set later play right away.
 *
 * @param attributes (required): Carousel attributes (Object)
 * @param isBackend (optional): (Boolean)
 * @returns Boolean
 */
export const hasImageAnimation = (attributes, isBackend = false) => {
	const { source = 'image', imageAnimation = {}, carousels = [] } = attributes;

	if ('image' !== source) {
		return false;
	}

	const hasAny = animation => targets.some(key => {
		const effect = animation?.[key]?.in?.effect;

		return effect && 'none' !== effect;
	});

	return isBackend || hasAny(imageAnimation) || carousels.some(({ animation } = {}) => hasAny(animation));
};
