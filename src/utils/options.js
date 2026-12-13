import { __ } from '@wordpress/i18n';

import { defaultIcon, imageIcon, blocksIcon } from './icons';

export const layouts = [
	{ label: __('Default', 'b-carousel-block'), value: 'default', icon: defaultIcon }
];

export const sources = [
	{ label: __('Image', 'b-carousel-block'), value: 'image', icon: imageIcon },
	{ label: __('Custom Blocks/Content', 'b-carousel-block'), value: 'blocks', icon: blocksIcon }
];

export const actions = [
	{ value: 'none', label: __('None', 'b-carousel-block') },
	{ value: 'link', label: __('Link', 'b-carousel-block') }
];

export const imgWidths = [
	{ value: '0px', label: __('Auto', 'b-carousel-block') },
	{ value: '100%', label: __('Full', 'b-carousel-block') }
];

export const effects = [
	{ label: __('Slide', 'b-carousel-block'), value: 'slide' },
	{ label: __('Fade', 'b-carousel-block'), value: 'fade' },
	{ label: __('Creative', 'b-carousel-block'), value: 'creative' }
];
export const capDisplays = [
	{ label: __('None', 'b-carousel-block'), value: 'none' },
	{ label: __('Normal', 'b-carousel-block'), value: 'normal' }
];
export const aligns = [
	{ label: __('Left', 'b-carousel-block'), value: 'left', icon: 'editor-alignleft' },
	{ label: __('Center', 'b-carousel-block'), value: 'center', icon: 'editor-aligncenter' },
	{ label: __('Right', 'b-carousel-block'), value: 'right', icon: 'editor-alignright' }
];

// Navigation and pagination presets, rendered by the shared SwiperControls. Free values only; the Premium version adds the rest (see the notices in General.js)
export const navStyles = [
	{ label: __('Plain', 'b-carousel-block'), value: 'plain' },
	{ label: __('Circle', 'b-carousel-block'), value: 'circle' },
	{ label: __('Square', 'b-carousel-block'), value: 'square' }
];

export const navPositions = [
	{ label: __('Sides Inside', 'b-carousel-block'), value: 'sides-inside' },
	{ label: __('Sides Outside', 'b-carousel-block'), value: 'sides-outside' },
	{ label: __('Center Split', 'b-carousel-block'), value: 'center-split' },
	{ label: __('Top Left', 'b-carousel-block'), value: 'top-left' },
	{ label: __('Top Right', 'b-carousel-block'), value: 'top-right' },
	{ label: __('Bottom Left', 'b-carousel-block'), value: 'bottom-left' },
	{ label: __('Bottom Center', 'b-carousel-block'), value: 'bottom-center' },
	{ label: __('Bottom Right', 'b-carousel-block'), value: 'bottom-right' }
];

export const pagTypes = [
	{ label: __('Bullets', 'b-carousel-block'), value: 'bullets' },
	{ label: __('Pills', 'b-carousel-block'), value: 'pills' },
	{ label: __('Fraction', 'b-carousel-block'), value: 'fraction' },
	{ label: __('Progress Bar', 'b-carousel-block'), value: 'progressbar' }
];

export const pagPositions = [
	{ label: __('Bottom Inside', 'b-carousel-block'), value: 'bottom-inside' },
	{ label: __('Bottom Outside', 'b-carousel-block'), value: 'bottom-outside' },
	{ label: __('Top Outside', 'b-carousel-block'), value: 'top-outside' },
	{ label: __('Left Center', 'b-carousel-block'), value: 'left-center' },
	{ label: __('Right Center', 'b-carousel-block'), value: 'right-center' }
];

export const pagDirections = [
	{ label: __('Horizontal', 'b-carousel-block'), value: 'horizontal' },
	{ label: __('Vertical', 'b-carousel-block'), value: 'vertical' }
];
// Pagination types that can stack into a column
export const verticalPagTypes = ['bullets', 'pills'];

export const generalStyleTabs = [
	{ name: 'general', title: __('General', 'b-carousel-block') },
	{ name: 'options', title: __('Options', 'b-carousel-block') },
	{ name: 'style', title: __('Style', 'b-carousel-block') }
];
