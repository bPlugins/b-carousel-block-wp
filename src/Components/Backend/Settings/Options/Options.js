import { __ } from '@wordpress/i18n';
import { PanelBody, PanelRow, RangeControl, SelectControl, ToggleControl } from '@wordpress/components';

import { Label, Notice } from '../../../../../../bpl-tools/Components';
import { effects } from '../../../../utils/options';

const Options = ({ attributes, setAttributes, updateOptions }) => {
	const { carouselOptions } = attributes; // Defaults below match what Default.js does with a missing key (blocks saved before the option existed)
	const { isLoop, allowTouchMove = true, speed, autoplayOptions, effect = 'slide', keyboard = {} } = carouselOptions;
	const { enabled: isAutoplay, delay = 1.5, disableOnInteraction = false, pauseOnMouseEnter = false } = autoplayOptions || {};

	const panelBodyIF = {
		className: 'bPlPanelBody',
		initialOpen: false
	}

	return <>
		<PanelBody className='bPlPanelBody' title={__('Basic', 'b-carousel-block')}>
			<ToggleControl label={__('Enable Loop', 'b-carousel-block')} checked={!!isLoop} onChange={val => updateOptions('isLoop', val)} />
			<small>{__('Total number of slides must be more then column count', 'b-carousel-block')}</small>

			<ToggleControl label={__('Enable Touch Move', 'b-carousel-block')} checked={!!allowTouchMove} onChange={val => updateOptions('allowTouchMove', val)} />

			<Label>{__('Speed (s):', 'b-carousel-block')}</Label>
			<RangeControl value={speed} onChange={val => updateOptions('speed', val)} min={0} max={10} step={.05} />
			<small>{__('Smaller speed will be slide faster', 'b-carousel-block')}</small>

			<Notice status='premium' isIcon={true}>{__('Vertical direction, free mode (with sticky snapping) and sliding with the mouse wheel are available in Carousel Block Pro.', 'b-carousel-block')}</Notice>
		</PanelBody>


		<PanelBody title={__('Autoplay', 'b-carousel-block')} {...panelBodyIF}>
			<ToggleControl label={__('Enable Autoplay', 'b-carousel-block')} checked={!!isAutoplay} onChange={val => updateOptions('autoplayOptions', val, 'enabled')} />

			{isAutoplay && <>
				<Label>{__('Autoplay Delay (s):', 'b-carousel-block')}</Label>
				<RangeControl value={delay} onChange={val => updateOptions('autoplayOptions', val, 'delay')} min={0} max={10} step={.05} />
				<small>{__('Smaller delay will be autoplay faster', 'b-carousel-block')}</small>

				<ToggleControl className='mt20' label={__('Disable on Interaction', 'b-carousel-block')} checked={!!disableOnInteraction} onChange={val => updateOptions('autoplayOptions', val, 'disableOnInteraction')} />

				<ToggleControl className='mt10' label={__('Pause on Mouse Enter', 'b-carousel-block')} checked={!!pauseOnMouseEnter} onChange={val => updateOptions('autoplayOptions', val, 'pauseOnMouseEnter')} />
				<small>{__('If \'Disable on Interaction\' is also enabled, it will stop autoplay instead of pause', 'b-carousel-block')}</small>
			</>}

			<Notice status='premium' isIcon={true}>{__('Reverse direction and stopping on the last slide are available in Carousel Block Pro.', 'b-carousel-block')}</Notice>
		</PanelBody>


		<PanelBody title={__('Effects', 'b-carousel-block')} {...panelBodyIF}>
			<PanelRow>
				<Label className=''>{__('Effect:', 'b-carousel-block')}</Label>
				<SelectControl value={effect}
					onChange={val => {
						setAttributes({
							carouselOptions: {
								...carouselOptions,
								effect: val,
								columns: ['slide'].includes(val) ? { desktop: 3, tablet: 2, mobile: 1 } : { desktop: 1, tablet: 1, mobile: 1 }
							},

							width: { desktop: '100%', tablet: '100%', mobile: '100%' },
							height: { desktop: '350px', tablet: '300px', mobile: '250px' },
							padding: { vertical: '10px', horizontal: '10px' }
						});
					}}
					options={effects}
				/>
			</PanelRow>
			<small>{'fade' === effect ? __('This effect always shows one slide at a time, whatever the Columns.', 'b-carousel-block') : __('To work the creative effect properly, set single column per view.', 'b-carousel-block')}</small>
			<br />
			<small>{__('Some settings may change when effect will be changed.', 'b-carousel-block')}</small>

			<Notice status='premium' isIcon={true}>{__('Cube, coverflow, flip and cards effects, creative presets (zoom through, cover, push, stack, expand, shrink and grow, custom), holding the previous slide for the fade effect, and transitions (parallax blocks, a gap between slides and a stage tint from each item\'s accent colour) are available in Carousel Block Pro.', 'b-carousel-block')}</Notice>
		</PanelBody>


		<PanelBody title={__('Keyboard', 'b-carousel-block')} {...panelBodyIF}>
			<ToggleControl label={__('Enable Slide on Arrow Keys', 'b-carousel-block')} checked={!!keyboard.enabled} onChange={val => updateOptions('keyboard', val, 'enabled')} />
			{keyboard.enabled && <ToggleControl className='mt10' label={__('Only When in View', 'b-carousel-block')} checked={false !== keyboard.onlyInViewport} onChange={val => updateOptions('keyboard', val, 'onlyInViewport')} />}
			<small>{__('Left and right (or up and down when vertical) arrow keys move the slides on the frontend. Keep "Only When in View" on when the page has several carousels.', 'b-carousel-block')}</small>
		</PanelBody>
	</>
}
export default Options;