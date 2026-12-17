import { devices, hideSuffix, limits } from './options';

/**
 * Turns a block's bicbLayer attribute into the classes and attributes layers.scss and runtime.js read.
 * Mirrors \BICB\Layers::getMarkup() in includes/Layers.php, which does this for the frontend; the content modal uses it to preview the layer on the editable block.
 * Only the per-device visibility, the click action and the decorative flag are read; any other key of the attribute (saved by the Premium version) is kept as it is but ignored.
 *
 * @param layer (required): The bicbLayer attribute (Object)
 * @returns { classes, vars, attrs } or null when the block isn't a layer (Object|null)
 */

// A number within the limits, or null for anything empty or not a number (as PHP's is_numeric() reads it: '12px' isn't one)
export const toNumber = (value, { min, max }) => {
	const number = 'number' === typeof value ? value : ('string' === typeof value && /^\s*[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?\s*$/i.test(value) ? Number(value) : NaN);

	return isFinite(number) ? Math.min(max, Math.max(min, number)) : null;
};

const getLayerMarkup = layer => {
	if (!layer || 'object' !== typeof layer) {
		return null;
	}

	const classes = [];
	const attrs = {};

	// Per-device visibility: display none at the plugin breakpoints
	const { hide = {} } = layer;
	devices.forEach(device => true === hide?.[device] && classes.push(`bicbLayerHide${hideSuffix[device]}`));

	// A decorative layer is hidden from screen readers, unless it's a control
	const { action = 'none', index, decorative = false } = layer;
	if (['next', 'prev', 'goto'].includes(action)) {
		attrs['data-bicb-action'] = action;
		'goto' === action && (attrs['data-bicb-goto'] = String(Math.round(toNumber(index, limits.index) || 0)));
		classes.push('bicbLayerAction');
	} else if (decorative) {
		attrs['aria-hidden'] = 'true';
	}

	if (!classes.length && !Object.keys(attrs).length) {
		return null;
	}

	return { classes: ['bicbLayer', ...classes], vars: {}, attrs };
};
export default getLayerMarkup;
