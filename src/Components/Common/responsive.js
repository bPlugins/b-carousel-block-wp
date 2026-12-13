/**
 * Per-device values: an option is either a plain value (the old shape, used on every device) or { desktop, tablet, mobile }.
 * An empty device inherits the next larger one, so tablet falls back to desktop and mobile to tablet.
 */

export const devices = ['desktop', 'tablet', 'mobile'];

const isSet = value => !(undefined === value || null === value || '' === value);

/**
 * Whether the value is the { desktop, tablet, mobile } shape.
 *
 * @param value (required): any
 * @returns (Boolean)
 */
export const isDeviceValue = value => !!value && 'object' === typeof value && !Array.isArray(value) && devices.some(device => device in value);

/**
 * The values each device uses, after inheritance.
 *
 * @param value (required): a plain value or { desktop, tablet, mobile }
 * @returns { desktop, tablet, mobile, isDevice } (Object). isDevice is false for a plain value
 */
export const getDeviceValues = value => {
	if (!isDeviceValue(value)) {
		return { desktop: value, tablet: value, mobile: value, isDevice: false };
	}

	const desktop = value.desktop;
	const tablet = isSet(value.tablet) ? value.tablet : desktop;
	const mobile = isSet(value.mobile) ? value.mobile : tablet;

	return { desktop, tablet, mobile, isDevice: true };
};

/**
 * The value one device uses.
 *
 * @param value (required): a plain value or { desktop, tablet, mobile }
 * @param device (optional): 'desktop' (String)
 */
export const getDeviceValue = (value, device = 'desktop') => {
	const values = getDeviceValues(value);

	return values[device] ?? values.desktop;
};

/**
 * Sets one device. Editing desktop keeps a plain value plain, so an untouched carousel saves the old shape.
 *
 * @param value (required): a plain value or { desktop, tablet, mobile }
 * @param device (required): String
 * @param val (required): the new value of that device
 */
export const setDeviceValue = (value, device, val) => {
	if ('desktop' === device && !isDeviceValue(value)) {
		return val;
	}

	return { ...(isDeviceValue(value) ? value : { desktop: value }), [device]: val };
};

/**
 * CSS of a per-device option for the base rule and the tablet/mobile media queries.
 * A plain value gives only the base CSS, exactly as before; a device left empty gives nothing and inherits through the cascade.
 *
 * @param value (required): a plain value or { desktop, tablet, mobile }
 * @param toCSS (required): value => CSS declarations (Function)
 * @returns { desktop, tablet, mobile } (Object) of CSS strings
 */
export const getDeviceCSS = (value, toCSS) => {
	if (!isDeviceValue(value)) {
		return { desktop: toCSS(value), tablet: '', mobile: '' };
	}

	return {
		desktop: toCSS(value.desktop),
		tablet: isSet(value.tablet) ? toCSS(value.tablet) : '',
		mobile: isSet(value.mobile) ? toCSS(value.mobile) : ''
	};
};
