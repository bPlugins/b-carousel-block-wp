import { __ } from '@wordpress/i18n';
import { PanelBody, RangeControl, SelectControl, Button } from '@wordpress/components';

import { Notice } from '../../../bpl-tools/Components';

import { effectOptions, getEffect, defaultDuration, limits } from './presets';
import getAnimationMarkup from './markup';
import { previewAnimation } from './runtime';

// The block's element in the content modal's canvas iframe
const getBlockNode = clientId => {
	const iframe = document.querySelector('.bPlBlockContentModal iframe[name="editor-canvas"]');
	const doc = iframe?.contentDocument || document;

	return doc.querySelector(`[data-block="${clientId}"]`);
};

// The Premium animation features, also listed under the Image source's Animation panel
export const proAnimationNotice = () => __('29 more effects (clip and curtain reveals, slices, text effects, count up and scramble), custom values, Ken Burns options, loop animations, out animations and out mode, easing, word, character, line and mark split, stagger and waiting for the out animation are available in Carousel Block Pro.', 'b-carousel-block');

/**
 * Inspector panel for a block inside the carousel's content modal.
 *
 * @props clientId, attributes, setAttributes: From BlockEdit
 */
const AnimationPanel = ({ clientId, attributes, setAttributes }) => {
	const animation = attributes.bicbAnimation || {};
	const { in: animIn = {} } = animation;

	// Other keys of the attribute are kept as they are
	const update = (key, val) => setAttributes({ bicbAnimation: { ...animation, in: { ...animIn, [key]: val } } });

	return <PanelBody className='bPlPanelBody bicbAnimationPanel' title={__('Animation', 'b-carousel-block')} initialOpen={!!animIn.effect}>
		<SelectControl label={__('Effect', 'b-carousel-block')} value={animIn.effect || ''} onChange={val => update('effect', val)} options={effectOptions} />
		<small>{__('Plays each time the slide becomes active.', 'b-carousel-block')}</small>

		{/* An effect this version doesn't have (saved by the Premium version) just shows the element, so it gets no controls */}
		{getEffect(animIn.effect) && <>
			<RangeControl className='bPlMT10' label={__('Duration (ms):', 'b-carousel-block')} value={animIn.duration ?? defaultDuration} onChange={val => update('duration', val)} min={limits.duration.min} max={limits.duration.max} step={50} />

			<RangeControl className='bPlMT10' label={__('Delay (ms):', 'b-carousel-block')} value={animIn.delay ?? 0} onChange={val => update('delay', val)} min={limits.delay.min} max={limits.delay.max} step={50} />

			<Button className='bPlMT10' variant='secondary' icon='controls-play' onClick={() => previewAnimation(getBlockNode(clientId), getAnimationMarkup(animation))}>{__('Preview', 'b-carousel-block')}</Button>
		</>}

		<Notice status='premium' isIcon={true}>{proAnimationNotice()}</Notice>
	</PanelBody>;
};
export default AnimationPanel;
