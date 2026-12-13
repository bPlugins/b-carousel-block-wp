import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';

import { Notice } from '../../../bpl-tools/Components';

import ImageAnimationControls from './ImageAnimationControls';
import { proAnimationNotice } from '../Animation/AnimationPanel';

// Carousel-wide image and caption animation of the Image source (General tab); each item can override it from its own settings
const ImageAnimationPanel = ({ attributes, setAttributes }) => {
	const { imageAnimation = {}, caption = {} } = attributes;

	return <PanelBody className='bPlPanelBody' title={__('Animation', 'b-carousel-block')} initialOpen={false}>
		<ImageAnimationControls value={imageAnimation} onChange={val => setAttributes({ imageAnimation: val })} isCaption={'none' !== (caption?.display || 'none')} />
		<br />
		<small>{__('Applies to every item. Change one item\'s animation from its settings in Carousel Items.', 'b-carousel-block')}</small>

		<Notice status='premium' isIcon={true}>{proAnimationNotice()}</Notice>
	</PanelBody>;
};
export default ImageAnimationPanel;
