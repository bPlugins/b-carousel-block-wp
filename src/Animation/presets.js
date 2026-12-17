import { __ } from '@wordpress/i18n';

/**
 * Element animation presets for the Custom Blocks source.
 *
 * Every keyframe goes from a hidden state to `none`, touching only transform/opacity, and plays when a slide becomes active.
 * Keep the effect names in sync with includes/Animation.php, which whitelists them for the frontend markup.
 */

export const defaultEasing = 'cubic-bezier(.2,.8,.2,1)';
export const defaultDuration = 850;

export const effects = [
	{ value: 'fade', label: __('Fade', 'b-carousel-block'), keyframes: 'from{opacity:0}to{opacity:1}' },
	{ value: 'fadeUp', label: __('Fade Up', 'b-carousel-block'), keyframes: 'from{opacity:0;transform:translateY(32px)}to{opacity:1;transform:none}' },
	{ value: 'fadeDown', label: __('Fade Down', 'b-carousel-block'), keyframes: 'from{opacity:0;transform:translateY(-32px)}to{opacity:1;transform:none}' },
	{ value: 'slideLeft', label: __('Slide From Left', 'b-carousel-block'), keyframes: 'from{opacity:0;transform:translateX(-70px)}to{opacity:1;transform:none}' },
	{ value: 'slideRight', label: __('Slide From Right', 'b-carousel-block'), keyframes: 'from{opacity:0;transform:translateX(70px)}to{opacity:1;transform:none}' },
	{ value: 'zoomIn', label: __('Zoom In', 'b-carousel-block'), keyframes: 'from{opacity:0;transform:scale(.6)}to{opacity:1;transform:none}' }
];

export const getEffect = name => effects.find(({ value }) => value === name);

// Options for the effect SelectControl
export const effectOptions = [
	{ label: __('None', 'b-carousel-block'), value: '' },
	...effects.map(({ value, label }) => ({ value, label }))
];

export const limits = {
	duration: { min: 0, max: 10000 },
	delay: { min: 0, max: 10000 }
};
