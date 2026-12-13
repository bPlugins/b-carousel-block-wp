import { __ } from '@wordpress/i18n';
import { createInterpolateElement } from '@wordpress/element';
import { AlignmentControl, BlockControls, InspectorControls } from '@wordpress/block-editor';
import { TabPanel } from '@wordpress/components';

import { BBlocksAds, Notice } from '../../../../../bpl-tools/Components';

import { generalStyleTabs } from '../../../utils/options';
import General from './General/General';
import Options from './Options/Options';
import Style from './Style/Style';
import { updateData } from '../../../../../bpl-tools/utils/functions';
import { pricingUrl } from '../../../utils/data';

const Settings = ({ attributes, setAttributes, setActiveIndex }) => {
	const { alignment = 'center', carouselOptions } = attributes;

	const updateOptions = (type, val, ...props) => {
		setAttributes({ carouselOptions: updateData(carouselOptions, val, type, ...props) });
	}

	const commonProps = { attributes, setAttributes }
	const genOptProps = { ...commonProps, updateOptions }

	return <>
		<InspectorControls>
			<div className='bPlInspectorInfo'>
				<BBlocksAds />
			</div>

			<TabPanel className='bPlTabPanel' activeClass='activeTab' tabs={generalStyleTabs}>{tab => <>
				{'general' === tab.name && <General {...genOptProps} setActiveIndex={setActiveIndex} />}


				{'options' === tab.name && <Options {...genOptProps} />}


				{'style' === tab.name && <Style {...genOptProps} />}
			</>}</TabPanel>

			{/* One plain line on what Pro adds; each panel names the options of its own area */}
			<div className='bPlInspectorInfo'>
				<Notice className='' status='premium' isIcon={true}>
					{createInterpolateElement(__('<a>Carousel Block Pro</a> adds the Masonry layout, a lightbox, cube, coverflow, flip and cards effects, more element animations, numbers, tabs and thumbnail pagination, a second pagination, an overlay layer, free positioning and parallax for layers, free mode and mouse wheel control.', 'b-carousel-block'), { a: <a href={pricingUrl} target='_blank' rel='noopener noreferrer' /> })}
				</Notice>
			</div>
		</InspectorControls>


		<BlockControls>
			<AlignmentControl value={alignment} onChange={val => setAttributes({ alignment: val })} describedBy={__('Carousel Alignment', 'b-carousel-block')} alignmentControls={[
				{ title: __('Carousel in left', 'b-carousel-block'), align: 'left', icon: 'align-left' },
				{ title: __('Carousel in center', 'b-carousel-block'), align: 'center', icon: 'align-center' },
				{ title: __('Carousel in right', 'b-carousel-block'), align: 'right', icon: 'align-right' }
			]} />
		</BlockControls>
	</>;
};
export default Settings;