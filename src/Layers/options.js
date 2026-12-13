import { __ } from '@wordpress/i18n';

/**
 * Layer options, shared by the panel and markup.js. includes/Layers.php keeps the same lists and limits.
 */

export const devices = ['desktop', 'tablet', 'mobile'];

// Hide class suffix per device: bicbLayerHideDesktop, bicbLayerHideTablet, bicbLayerHideMobile (layers.scss maps them to the plugin breakpoints)
export const hideSuffix = { desktop: 'Desktop', tablet: 'Tablet', mobile: 'Mobile' };

export const actions = [
	{ label: __('None', 'b-carousel-block'), value: 'none' },
	{ label: __('Next Slide', 'b-carousel-block'), value: 'next' },
	{ label: __('Previous Slide', 'b-carousel-block'), value: 'prev' },
	{ label: __('Go to Slide', 'b-carousel-block'), value: 'goto' }
];

export const limits = {
	index: { min: 0, max: 999 }
};

// The Outline block style (a class, so it survives without the plugin); its CSS only applies inside carousel content
export const outlineStyle = { name: 'bicbOutline', label: __('Outline', 'b-carousel-block') };
export const outlineBlocks = ['core/heading', 'core/paragraph'];
