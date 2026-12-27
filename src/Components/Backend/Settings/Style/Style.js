import { __ } from '@wordpress/i18n';
import { PanelBody, __experimentalUnitControl as UnitControl, __experimentalBoxControl as WPBoxControl, __experimentalBorderBoxControl, BorderBoxControl as BBControl } from '@wordpress/components';

import { Background, BoxControl, ColorControl, ColorsControl, Label, Notice, Typography } from '../../../../../../bpl-tools/Components';
import { BorderControl, SpaceControl } from '../../../../../../bpl-tools/Components/Deprecated';
import { pxUnit, perUnit, emUnit } from '../../../../../../bpl-tools/utils/options';

import metadata from '../../../../block.json';
import { getFreeCarouselOptions } from '../../../../utils/functions';
import DeviceLabel, { useDevice } from '../DeviceLabel';
import { getDeviceValue, setDeviceValue } from '../../../Common/responsive';

const BorderBoxControl = BBControl || __experimentalBorderBoxControl;

const { navigation: navDefaults, pagination: pagDefaults } = metadata.attributes.carouselOptions.default;

// ColorsControl has no border key, so the arrow colours use three pickers per state
const NavColors = ({ label, value = {}, defaults = {}, onChange }) => <>
	<Label>{label}</Label>
	<ColorControl label={__('Color:', 'b-carousel-block')} value={value.color} onChange={val => onChange('color', val)} defaultColor={defaults.color} />
	<ColorControl label={__('Background:', 'b-carousel-block')} value={value.bg} onChange={val => onChange('bg', val)} defaultColor={defaults.bg} />
	<ColorControl label={__('Border:', 'b-carousel-block')} value={value.border} onChange={val => onChange('border', val)} defaultColor={defaults.border} />
</>

const Style = ({ attributes, setAttributes, updateOptions }) => {
	const { source = 'image', background, padding, border, radius, carouselOptions = {}, isPage, isPrevNext, caption = {} } = attributes;
	const { navigation = {}, pagination = {} } = carouselOptions;
	const renderedPag = getFreeCarouselOptions(carouselOptions).pagination; // The types this version draws (a Premium type falls back to bullets)
	const { display = 'none', typo, colors, overlay, padding: capPadding } = caption; // Same default as Slide.js: no saved display = hidden
	const device = useDevice(); // Padding is per device

	const panelBodyIF = {
		className: 'bPlPanelBody',
		initialOpen: false
	}

	return <>
		<PanelBody className='bPlPanelBody' title={__('Carousel', 'b-carousel-block')}>
			<Background label={__('Background:', 'b-carousel-block')} value={background} onChange={val => setAttributes({ background: val })} defaults={{ color: '#0000' }} />

			<DeviceLabel>{__('Padding:', 'b-carousel-block')}</DeviceLabel>
			<SpaceControl label={null} value={getDeviceValue(padding, device)} onChange={val => setAttributes({ padding: setDeviceValue(padding, device, val) })} defaults={{ vertical: '10px', horizontal: '10px' }} />

			<BorderBoxControl className='bPlMT20' label={__('Border:', 'b-carousel-block')} value={border} onChange={val => setAttributes({ border: val })} />

			<BoxControl className='bPlMT20' label={__('Radius:', 'b-carousel-block')} values={radius} onChange={val => setAttributes({ radius: val })} />
		</PanelBody>


		{isPrevNext && <PanelBody title={__('Navigation', 'b-carousel-block')} {...panelBodyIF}>
			<UnitControl label={__('Button Size:', 'b-carousel-block')} labelPosition='left' value={navigation.size} onChange={val => updateOptions('navigation', val, 'size')} units={[pxUnit(), emUnit()]} />

			<UnitControl className='bPlMT10' label={__('Icon Size:', 'b-carousel-block')} labelPosition='left' value={navigation.iconSize} onChange={val => updateOptions('navigation', val, 'iconSize')} units={[pxUnit(), perUnit(), emUnit()]} />

			<NavColors label={__('Colors:', 'b-carousel-block')} value={navigation.colors} defaults={navDefaults.colors} onChange={(key, val) => updateOptions('navigation', val, 'colors', key)} />

			<NavColors label={__('Hover Colors:', 'b-carousel-block')} value={navigation.hoverColors} defaults={navDefaults.hoverColors} onChange={(key, val) => updateOptions('navigation', val, 'hoverColors', key)} />

			{['circle', 'square'].includes(navigation.style) && <UnitControl className='bPlMT10' label={__('Border Width:', 'b-carousel-block')} labelPosition='left' value={navigation.borderWidth || '1px'} onChange={val => updateOptions('navigation', val, 'borderWidth')} units={[pxUnit(1)]} />}

			{/* Empty keys follow the shared colours above, so Next can be filled while Prev stays outlined */}
			<NavColors label={__('Next Arrow Colors:', 'b-carousel-block')} value={navigation.nextColors} onChange={(key, val) => updateOptions('navigation', val, 'nextColors', key)} />

			<NavColors label={__('Next Arrow Hover Colors:', 'b-carousel-block')} value={navigation.nextHoverColors} onChange={(key, val) => updateOptions('navigation', val, 'nextHoverColors', key)} />
			<small>{__('Leave the Next Arrow colors empty to match the Previous arrow.', 'b-carousel-block')}</small>
		</PanelBody>}


		{isPage && <PanelBody title={__('Pagination', 'b-carousel-block')} {...panelBodyIF}>
			<UnitControl label={__('Size:', 'b-carousel-block')} labelPosition='left' value={pagination.size} onChange={val => updateOptions('pagination', val, 'size')} units={[pxUnit(), perUnit(), emUnit()]} />

			<ColorControl label={__('Color:', 'b-carousel-block')} value={pagination.colors?.color} onChange={val => updateOptions('pagination', val, 'colors', 'color')} defaultColor={pagDefaults.colors.color} />

			<ColorControl label={__('Active Color:', 'b-carousel-block')} value={pagination.colors?.activeColor} onChange={val => updateOptions('pagination', val, 'colors', 'activeColor')} defaultColor={pagDefaults.colors.activeColor} />

			{/* Only the dots and pills draw a border */}
			{[renderedPag.type, renderedPag.mobileType].some(type => ['bullets', 'pills'].includes(type)) && <BorderControl label={__('Border:', 'b-carousel-block')} value={pagination.border} onChange={val => updateOptions('pagination', val, 'border')} />}

			<Notice status='premium' isIcon={true}>{__('Active scale, tab and number colours, thumbnail cards (sizes per device) and the second pagination style are available in Carousel Block Pro.', 'b-carousel-block')}</Notice>
		</PanelBody>}


		{'image' === source && 'none' !== display && <PanelBody title={__('Caption', 'b-carousel-block')} {...panelBodyIF}>
			<Typography value={typo} onChange={val => setAttributes({ caption: { ...caption, typo: val } })} defaults={{ fontSize: { desktop: 16, tablet: 15, mobile: 15 } }} />

			<Background className='bPlMT15' label={__('Overlay:', 'b-carousel-block')} value={overlay} onChange={val => setAttributes({ caption: { ...caption, overlay: val } })} isImage={false} />

			<ColorsControl value={colors} onChange={val => setAttributes({ caption: { ...caption, colors: val } })} defaults={{ color: '#fff', bg: '#0000' }} />

			<DeviceLabel>{__('Padding:', 'b-carousel-block')}</DeviceLabel>
			<WPBoxControl label='' values={getDeviceValue(capPadding, device)} resetValues={{ top: '5px', right: '8px', bottom: '5px', left: '8px' }} onChange={val => setAttributes({ caption: { ...caption, padding: setDeviceValue(capPadding, device, val) } })} />
		</PanelBody>}
	</>
}
export default Style;