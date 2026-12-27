import { __ } from '@wordpress/i18n';
import { withSelect } from '@wordpress/data';
import { PanelBody, PanelRow, RangeControl, SelectControl, TextControl, ToggleControl, __experimentalUnitControl as UnitControl } from '@wordpress/components';

import { Label, Device, HelpPanel, ItemsPanel, BtnGroup, Notice } from '../../../../../../bpl-tools/Components';
import { pxUnit, perUnit, emUnit, vhUnit, remUnit } from '../../../../../../bpl-tools/utils/options';

import { aligns, capDisplays, imgWidths, navPositions, navStyles, pagDirections, pagPositions, pagTypes, sources, verticalPagTypes } from '../../../../utils/options';
import { contentItemStyle, switchSourceAttributes } from '../../../../utils/functions';
import ItemSettings from './ItemSettings';
import ImageAnimationPanel from '../../../../ImageAnimation/ImageAnimationPanel';
import { DeviceUnit } from './PaginationControls';
import DeviceLabel from '../DeviceLabel';
import { getDeviceValue, setDeviceValue } from '../../../Common/responsive';

// Left/right-center pagination stacks into a column over (or beside) the track edge
const SIDE_PAG_POSITIONS = ['left-center', 'right-center'];

// Mobile fallback for the pagination type; empty = the same type as desktop. A type only the Premium version has (numbers, thumbs, tabs) is ignored on phones, so they show the desktop type (getFreeCarouselOptions)
const mobilePagTypes = [
	{ label: __('Same as desktop', 'b-carousel-block'), value: '' },
	...pagTypes
];

const General = ({ attributes, setAttributes, activeIndex, setActiveIndex, updateOptions, device }) => {
	const { source, width = {}, height = {}, elements = {}, carouselOptions, isPage, isPrevNext, image = { width: '100%' }, caption = {} } = attributes;
	const { columns, columnGap, navigation = {}, pagination = {} } = carouselOptions;
	const { textAlign = 'left' } = caption;
	// As Slide.js renders it: no display is none, and any other one (hover, saved by the Premium version) shows normally
	const display = 'none' === (caption.display || 'none') ? 'none' : 'normal';

	const panelBodyIF = {
		className: 'bPlPanelBody',
		initialOpen: false
	}

	const itemsProps = { attributes, setAttributes, arrKey: 'carousels', activeIndex, setActiveIndex }

	const isImage = 'image' === source;
	const isNavEdge = /^(top|bottom)-/.test(navigation.position || ''); // Only top-*/bottom-* arrows can sit inside or outside the slider
	const isPagSide = SIDE_PAG_POSITIONS.includes(pagination.position);

	return <>
		<HelpPanel slug='b-carousel-block' docsLink='https://bplugins.com/docs/b-carousel-block/' />

		<PanelBody className='bPlPanelBody' title={__('Source', 'b-carousel-block')}>
			<BtnGroup label={__('Source:', 'b-carousel-block')} value={source} onChange={val => setAttributes({ source: val, ...switchSourceAttributes(attributes, val) })} options={sources} isTextIcon={true} />
		</PanelBody>


		<PanelBody className='bPlPanelBody' title={__('Carousel Items', 'b-carousel-block')}>
			<ItemsPanel {...itemsProps} newItem={{
				image: { id: null, url: '', alt: '', title: '' },
				action: 'none',
				link: '',
				caption: '',
				title: '',
				content: '',
				...('blocks' === source ? contentItemStyle : {})
			}} ItemSettings={ItemSettings} itemLabel={__('Carousel', 'b-carousel-block')} design='sortable' />
		</PanelBody>


		<PanelBody title={__('Layout', 'b-carousel-block')} {...panelBodyIF}>
			<UnitControl label={<PanelRow>
				{__('Width:', 'b-carousel-block')}
				<Device />
			</PanelRow>} value={width[device]} onChange={val => setAttributes({ width: { ...width, [device]: val } })} units={[pxUnit(960), perUnit(100), emUnit(60)]} />

			<UnitControl className='bPlMT20' label={<PanelRow>
				{__('Height:', 'b-carousel-block')}
				<Device />
			</PanelRow>} value={height[device]} onChange={val => setAttributes({ height: { ...height, [device]: val } })} units={[pxUnit(250), vhUnit(30), emUnit(16), remUnit(16)]} />

			<PanelRow className='bPlMT20'>
				<Label className='bPlMB5'>{__('Columns:', 'b-carousel-block')}</Label>
				<Device />
			</PanelRow>
			<RangeControl value={columns[device]} onChange={val => updateOptions('columns', { ...columns, [device]: val })} min={1} max={6} step={1} beforeIcon='grid-view' />

			<DeviceLabel>{__('Column Gap:', 'b-carousel-block')}</DeviceLabel>
			<RangeControl value={getDeviceValue(columnGap, device)} onChange={val => updateOptions('columnGap', setDeviceValue(columnGap, device, val))} min={0} max={250} step={1} beforeIcon='arrow-right-alt' />

			<Notice status='premium' isIcon={true}>{__('The Masonry layout is available in Carousel Block Pro.', 'b-carousel-block')}</Notice>
		</PanelBody>


		<PanelBody title={__('Navigation', 'b-carousel-block')} {...panelBodyIF}>
			<ToggleControl label={__('Show Navigation', 'b-carousel-block')} checked={isPrevNext} onChange={val => setAttributes({ isPrevNext: val })} />

			{isPrevNext && <>
				<BtnGroup className='bPlMT20' label={__('Style:', 'b-carousel-block')} value={navigation.style} onChange={val => updateOptions('navigation', val, 'style')} options={navStyles} />

				<SelectControl className='bPlMT20' label={__('Position', 'b-carousel-block')} labelPosition='left' value={navigation.position} onChange={val => updateOptions('navigation', val, 'position')} options={navPositions} />

				{isNavEdge && <ToggleControl className='bPlMT20' label={__('Place inside the slider', 'b-carousel-block')} checked={navigation.inside} onChange={val => updateOptions('navigation', val, 'inside')} />}

				{'center-split' === navigation.position && <DeviceUnit className='bPlMT20' label={__('Gap Between Arrows:', 'b-carousel-block')} value={navigation.splitGap} defaultValue='120px' onChange={val => updateOptions('navigation', val, 'splitGap')} units={[pxUnit(120), perUnit(20), emUnit(8)]} />}

				{/* Empty keeps "Previous slide"/"Next slide" */}
				<TextControl className='bPlMT20' label={__('Previous Label', 'b-carousel-block')} value={navigation.labels?.prev || ''} placeholder={__('Previous slide', 'b-carousel-block')} onChange={val => updateOptions('navigation', val, 'labels', 'prev')} />
				<TextControl label={__('Next Label', 'b-carousel-block')} value={navigation.labels?.next || ''} placeholder={__('Next slide', 'b-carousel-block')} onChange={val => updateOptions('navigation', val, 'labels', 'next')} help={__('What screen readers announce for the arrows.', 'b-carousel-block')} />

				<ToggleControl className='bPlMT20' label={__('Show On Desktop', 'b-carousel-block')} checked={false !== navigation.inDesktop} onChange={val => updateOptions('navigation', val, 'inDesktop')} />

				<ToggleControl className='bPlMT10' label={__('Show On Tablet', 'b-carousel-block')} checked={navigation.inTablet} onChange={val => updateOptions('navigation', val, 'inTablet')} />

				<ToggleControl className='bPlMT10' label={__('Show On Mobile', 'b-carousel-block')} checked={navigation.inMobile} onChange={val => updateOptions('navigation', val, 'inMobile')} />
			</>}

			<Notice status='premium' isIcon={true}>{__('The text arrow style (showing the labels) and custom arrow positions (with per-device offsets) are available in Carousel Block Pro.', 'b-carousel-block')}</Notice>
		</PanelBody>


		<PanelBody title={__('Pagination', 'b-carousel-block')} {...panelBodyIF}>
			<ToggleControl label={__('Show Pagination', 'b-carousel-block')} checked={isPage} onChange={val => setAttributes({ isPage: val })} />

			{isPage && <>
				<SelectControl className='bPlMT20' label={__('Type', 'b-carousel-block')} labelPosition='left' value={pagination.type} onChange={val => updateOptions('pagination', val, 'type')} options={pagTypes} />

				<SelectControl className='bPlMT20' label={__('Position', 'b-carousel-block')} labelPosition='left' value={pagination.position} onChange={val => updateOptions('pagination', val, 'position')} options={pagPositions} />

				{/* A column at the side has no row to align in */}
				{!isPagSide && <BtnGroup className='bPlMT20' label={__('Align:', 'b-carousel-block')} value={pagination.align} defaultValue='center' onChange={val => updateOptions('pagination', val, 'align')} options={aligns} isIcon={true} />}

				{isPagSide && <ToggleControl className='bPlMT20' label={__('Place inside the slider', 'b-carousel-block')} checked={false !== pagination.inside} onChange={val => updateOptions('pagination', val, 'inside')} />}

				{/* Left/right-center already stack into a column; the top/bottom bands are one row high */}
				{!isPagSide && !['top-outside', 'bottom-outside'].includes(pagination.position) && verticalPagTypes.includes(pagination.type) && <BtnGroup className='bPlMT20' label={__('Direction:', 'b-carousel-block')} value={pagination.direction || 'horizontal'} onChange={val => updateOptions('pagination', val, 'direction')} options={pagDirections} />}

				<SelectControl className='bPlMT20' label={__('Type on Mobile', 'b-carousel-block')} labelPosition='left' value={pagination.mobileType || ''} onChange={val => updateOptions('pagination', val, 'mobileType')} options={mobilePagTypes} />
				<small>{__('e.g. pills on larger screens, a fraction on phones.', 'b-carousel-block')}</small>

				<ToggleControl className='bPlMT20' label={__('Enable Pagination Clickable', 'b-carousel-block')} checked={pagination.clickable} onChange={val => updateOptions('pagination', val, 'clickable')} />

				<ToggleControl className='bPlMT10' label={__('Show On Desktop', 'b-carousel-block')} checked={false !== pagination.inDesktop} onChange={val => updateOptions('pagination', val, 'inDesktop')} />

				<ToggleControl className='bPlMT10' label={__('Show On Tablet', 'b-carousel-block')} checked={pagination.inTablet} onChange={val => updateOptions('pagination', val, 'inTablet')} />

				<ToggleControl className='bPlMT10' label={__('Show On Mobile', 'b-carousel-block')} checked={pagination.inMobile} onChange={val => updateOptions('pagination', val, 'inMobile')} />
			</>}

			<Notice status='premium' isIcon={true}>{__('Numbers, tabs and thumbnail pagination (vertical too, and as the mobile type), tab styles and subtitles, counter roll, active scale, thumbnail cards, slide accent colours, navigation and custom positions (with per-device offsets), dynamic bullets, autoplay progress and a second pagination (e.g. a "02 / 06" counter beside the bullets) are available in Carousel Block Pro.', 'b-carousel-block')}</Notice>
		</PanelBody>


		{isImage && <PanelBody title={__('Image', 'b-carousel-block')} {...panelBodyIF}>
			<BtnGroup label={__('Width', 'b-carousel-block')} value={image?.width} onChange={val => setAttributes({ image: { ...image, width: val } })} options={imgWidths} />
		</PanelBody>}


		{isImage && <PanelBody title={__('Caption', 'b-carousel-block')} {...panelBodyIF}>
			<SelectControl label={__('Display', 'b-carousel-block')} labelPosition='left' value={display} onChange={val => setAttributes({ caption: { ...caption, display: val } })} options={capDisplays} />

			{'none' !== display && <>
				<small>{__('The caption shows on the image. Change the overlay color from Style -> Caption panel.', 'b-carousel-block')}</small>

				<PanelRow className='bPlMT20'>
					<Label className=''>{__('Text Align:', 'b-carousel-block')}</Label>
					<BtnGroup value={textAlign} onChange={val => setAttributes({ caption: { ...caption, textAlign: val } })} options={aligns} isIcon={true} />
				</PanelRow>
			</>}

			<Notice status='premium' isIcon={true}>{__('Hover display, the below-image position and vertical align are available in Carousel Block Pro.', 'b-carousel-block')}</Notice>
		</PanelBody>}


		{isImage && <ImageAnimationPanel {...{ attributes, setAttributes }} />}


		{isImage && <PanelBody title={__('Slide Link', 'b-carousel-block')} {...panelBodyIF}>
			<ToggleControl label={__('Open link in new tab?', 'b-carousel-block')} checked={elements?.linkNewTab} onChange={val => setAttributes({ elements: { ...elements, linkNewTab: val } })} />
			<small>{__('The link is on the image. Set it from each item\'s Click Action.', 'b-carousel-block')}</small>

			<Notice status='premium' isIcon={true}>{__('A link on the caption is available in Carousel Block Pro.', 'b-carousel-block')}</Notice>
		</PanelBody>}
	</>
}
export default withSelect((select) => {
	return {
		device: select('core/editor')?.getDeviceType?.()?.toLowerCase() || 'desktop' // The Widgets screen has no core/editor
	}
})(General);
