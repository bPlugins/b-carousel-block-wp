import { useState, useMemo } from 'react';
import { __, sprintf } from '@wordpress/i18n';
import { useSelect } from '@wordpress/data';
import { Button, SelectControl, TextControl, __experimentalBorderBoxControl, BorderBoxControl as BBControl } from '@wordpress/components';
import { produce } from 'immer';

import { Label, InlineDetailMediaUpload, BlockContentModal, Background, BoxControl, Notice } from '../../../../../../bpl-tools/Components';

import { actions } from '../../../../utils/options';
import { getModalSettings, ModalKeyGuard } from '../../../../Animation/editor';
import { withLayersSettings } from '../../../../Layers/editor';
import ImageAnimationControls from '../../../../ImageAnimation/ImageAnimationControls';
import DeviceLabel, { useDevice } from '../DeviceLabel';
import { getDeviceValue, setDeviceValue } from '../../../Common/responsive';

// Pre-6.3 WordPress only ships the experimental name
const BorderBoxControl = BBControl || __experimentalBorderBoxControl;

const ItemSettings = ({ attributes, setAttributes, arrKey, index, setActiveIndex = false }) => {
	const { source = 'image' } = attributes;
	const items = attributes[arrKey];
	const { image, action = 'none', link = '', caption, content = '', background, padding, border, radius } = items[index];

	const device = useDevice(); // The Custom Blocks item padding is per device

	// The carousel is the selected block whenever its sidebar is visible
	const clientId = useSelect(select => select('core/block-editor').getSelectedBlockClientId(), []);

	const [isContentOpen, setIsContentOpen] = useState(false);
	const [slideSize, setSlideSize] = useState({});

	// Turns on the Animation and Layer panels for the blocks in the content modal. Memoized: a new object would reapply the canvas styles on every keystroke
	const contentSettings = useMemo(() => withLayersSettings(getModalSettings()), []);

	const updateCarousel = (index, property, val, childProperty = null) => {
		const newItems = produce(attributes[arrKey], draft => {
			if (null !== childProperty) {
				draft[index][property][childProperty] = val;
			} else {
				draft[index][property] = val;
			}
		});

		setAttributes({ [arrKey]: newItems });
		setActiveIndex && setActiveIndex(index);
	}

	// Layout size of this slide in the canvas (an iframe in WP 6.5+), read before setActiveIndex remounts the carousel. offsetWidth/Height ignore Swiper's 3D effect transforms, unlike getBoundingClientRect
	const measureSlide = () => {
		const canvas = document.querySelector('iframe[name="editor-canvas"]')?.contentDocument ?? document;
		const slide = canvas.querySelector(`#block-${clientId} .bicbCarouselItem${index}`);

		setSlideSize(slide ? { width: Math.round(slide.offsetWidth), height: Math.round(slide.offsetHeight) } : {});
	}

	if ('blocks' === source) {
		return <>
			<Label className='bPlMB5'>{__('Content:', 'b-carousel-block')}</Label>
			<Button variant='secondary' onClick={() => {
				measureSlide();
				setActiveIndex && setActiveIndex(index); // Bring this slide into view behind the modal
				setIsContentOpen(true);
			}}>{content ? __('Edit Content', 'b-carousel-block') : __('Add Content', 'b-carousel-block')}</Button>

			<Background className='bPlMT20' label={__('Background:', 'b-carousel-block')} value={background} onChange={val => updateCarousel(index, 'background', val)} defaults={{ color: '#0000' }} />

			<DeviceLabel>{__('Padding:', 'b-carousel-block')}</DeviceLabel>
			<BoxControl values={getDeviceValue(padding, device) || {}} onChange={val => updateCarousel(index, 'padding', setDeviceValue(padding, device, val))} />

			<BorderBoxControl className='bPlMT20' label={__('Border:', 'b-carousel-block')} value={border} onChange={val => updateCarousel(index, 'border', val)} />

			<BoxControl className='bPlMT20' label={__('Radius:', 'b-carousel-block')} values={radius} onChange={val => updateCarousel(index, 'radius', val)} />

			<Notice status='premium' isIcon={true}>{__('A slide title and thumbnail for tabs, numbers and thumbnail pagination, and an accent colour for the pagination and stage tint are available in Carousel Block Pro.', 'b-carousel-block')}</Notice>

			<ModalKeyGuard>
				<BlockContentModal isOpen={isContentOpen} onClose={() => setIsContentOpen(false)} title={sprintf( /* translators: %d: Carousel item number. */ __('Carousel %d Content', 'b-carousel-block'), index + 1)} value={content} onChange={val => updateCarousel(index, 'content', val)} area={{ ...slideSize, background, padding: getDeviceValue(padding, device), border, radius }} settings={contentSettings} />
			</ModalKeyGuard>
		</>
	}

	return <>
		<Label className='bPlMB5'>{__('Image File:', 'b-carousel-block')}</Label>
		<InlineDetailMediaUpload value={image} onChange={val => updateCarousel(index, 'image', val)} placeholder={__('Enter Image URL', 'b-carousel-block')} />

		<TextControl className='bPlMT20' label={__('Caption:', 'b-carousel-block')} value={caption} onChange={val => updateCarousel(index, 'caption', val)} />

		<SelectControl className='bPlMT20' label={__('Click Action', 'b-carousel-block')} labelPosition='left' value={action} onChange={val => updateCarousel(index, 'action', val)} options={actions} />

		{'link' === action && <TextControl className='bPlMT20' label={__('Link:', 'b-carousel-block')} value={link} onChange={val => updateCarousel(index, 'link', val)} />}

		<BorderBoxControl className='bPlMT20' label={__('Border:', 'b-carousel-block')} value={border} onChange={val => updateCarousel(index, 'border', val)} />

		<BoxControl className='bPlMT20' label={__('Radius:', 'b-carousel-block')} values={radius} onChange={val => updateCarousel(index, 'radius', val)} />

		{/* Overrides the carousel's Animation panel for this item */}
		<div className='bPlMT20'>
			<ImageAnimationControls value={items[index].animation} onChange={val => updateCarousel(index, 'animation', val)} isItem={true} isCaption={'none' !== (attributes.caption?.display || 'none')} />
		</div>

		<Notice status='premium' isIcon={true}>{__('The lightbox click action, a thumbnail for thumbnail pagination, an accent colour for the pagination and stage tint, and more animation effects and options are available in Carousel Block Pro.', 'b-carousel-block')}</Notice>
	</>
}
export default ItemSettings;
