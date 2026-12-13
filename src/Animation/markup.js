import { getEffect, defaultEasing, defaultDuration, limits } from './presets';

/**
 * Turns a block's bicbAnimation attribute into the data attributes and CSS vars the stylesheet reads.
 * Mirrors \BICB\Animation::getMarkup() in includes/Animation.php, which does this for the frontend; the editor uses it for the modal preview.
 * Only the IN effect is read; any other key of the attribute is kept as it is but ignored.
 *
 * @param animation (required): The bicbAnimation attribute (Object)
 * @returns { attrs, vars } or null when the block has nothing to play (Object|null)
 */

// A number the way PHP's is_numeric() reads it ('300', ' 1.5', '1e3'), NaN for anything else ('12px', true, ''), so the editor preview and includes/Animation.php agree
export const toNumeric = value => {
	if ('number' === typeof value) {
		return value;
	}

	return 'string' === typeof value && /^\s*[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?\s*$/i.test(value) ? Number(value) : NaN;
};

// An integer within the limits, like PHP's (int) cast and clamp
const clamp = (value, { min, max }, fallback) => {
	const number = Math.trunc(toNumeric(value));

	return isFinite(number) ? Math.min(max, Math.max(min, number)) : fallback;
};

const getAnimationMarkup = animation => {
	const { effect = '', duration, delay } = animation?.in || {};

	if (!getEffect(effect)) {
		return null;
	}

	return {
		attrs: { 'data-bicb-in': effect },
		vars: {
			'--bicb-in-dur': `${clamp(duration, limits.duration, defaultDuration)}ms`,
			'--bicb-in-delay': `${clamp(delay, limits.delay, 0)}ms`,
			'--bicb-in-ease': defaultEasing
		}
	};
};
export default getAnimationMarkup;
