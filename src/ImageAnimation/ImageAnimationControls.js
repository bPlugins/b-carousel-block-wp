import { __ } from '@wordpress/i18n';
import { RangeControl, SelectControl } from '@wordpress/components';

import { Label } from '../../../bpl-tools/Components';

import { effectOptions as blockEffectOptions, getEffect, defaultDuration, limits } from '../Animation/presets';

/**
 * Image and caption animation controls of the Image source, for the carousel-wide default and for one item.
 * Uses the Custom Blocks presets; other keys of the value (saved by the Premium version) are kept as they are.
 *
 * @props value (required): { image: { in }, caption: { in } } (Object)
 * @props onChange (required): (Function)
 * @props isItem (optional): Adds the "Carousel Default" choice that falls back to the carousel's animation (Boolean)
 * @props isCaption (optional): Shows the caption controls (Boolean)
 */
const ImageAnimationControls = ({ value = {}, onChange, isItem = false, isCaption = true }) => {
	const update = (target, key, val) => {
		const current = value?.[target] || {};

		onChange({ ...value, [target]: { ...current, in: { ...(current.in || {}), [key]: val } } });
	};

	// Items choose between the carousel's effect (empty) and turning it off ('none'); the carousel itself only needs 'None'
	const [, ...options] = blockEffectOptions;
	const effectOptions = isItem ? [{ label: __('Carousel Default', 'b-carousel-block'), value: '' }, { label: __('None', 'b-carousel-block'), value: 'none' }, ...options] : [{ label: __('None', 'b-carousel-block'), value: '' }, ...options];

	const targetControls = (target, label) => {
		const { in: animIn = {} } = value?.[target] || {};

		return <>
			<Label className={'image' === target ? 'bPlMB5' : 'bPlMT20 bPlMB5'}>{label}</Label>

			<SelectControl label={__('In Effect', 'b-carousel-block')} value={animIn.effect || ''} onChange={val => update(target, 'effect', val)} options={effectOptions} />

			{/* An effect this version doesn't have (saved by the Premium version) just shows the element, so it gets no controls */}
			{getEffect(animIn.effect) && <>
				<RangeControl className='bPlMT10' label={__('Duration (ms):', 'b-carousel-block')} value={animIn.duration ?? defaultDuration} onChange={val => update(target, 'duration', val)} min={limits.duration.min} max={limits.duration.max} step={50} />

				<RangeControl className='bPlMT10' label={__('Delay (ms):', 'b-carousel-block')} value={animIn.delay ?? 0} onChange={val => update(target, 'delay', val)} min={limits.delay.min} max={limits.delay.max} step={50} />
			</>}
		</>;
	};

	return <>
		{targetControls('image', __('Image Animation', 'b-carousel-block'))}

		{isCaption && targetControls('caption', __('Caption Animation', 'b-carousel-block'))}

		<small>{__('Plays each time the slide becomes active.', 'b-carousel-block')}</small>
	</>;
};
export default ImageAnimationControls;
