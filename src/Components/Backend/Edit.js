import { useState, useEffect, useMemo } from 'react';
import { __ } from '@wordpress/i18n';
import { createInterpolateElement } from '@wordpress/element';
import { withSelect } from '@wordpress/data';
import { useBlockProps } from '@wordpress/block-editor';

import useIframeAssetSync from '../../../../bpl-tools/hooks/useIframeAssetSync';
import useRenderedBlocks from '../../../../bpl-tools/hooks/useRenderedBlocks';
import { Notice } from '../../../../bpl-tools/Components';

import Settings from './Settings/Settings';
import Selector from './Selector';
import Style from '../Common/Style';
import Carousel from '../Common/Carousel';
import { layouts, sources } from '../../utils/options';
import { resolveAttributes, initialSourceAttributes } from '../../utils/functions';
import { pricingUrl } from '../../utils/data';

const Edit = props => {
	const { attributes: attr, setAttributes, isEditorSidebarOpened, device } = props;
	// Memoized on the attributes object: resolving builds new nested objects, and the effects below key on their identity
	const attributes = useMemo(() => resolveAttributes(attr), [attr]); // Fills source/layout (and legacy controls) for blocks saved before those options existed
	const { source, layout, carousels, carouselOptions, isPage, isPrevNext } = attributes;

	const blockProps = useBlockProps();

	useIframeAssetSync(['bicb-carousel-editor-style-css', 'bicb-carousel-style-css']);

	const [activeIndex, setActiveIndex] = useState(0);
	const [rendered, setRendered] = useState(true);

	useEffect(() => {
		setRendered(!rendered);
	}, [carousels, carouselOptions, isPage, isPrevNext, isEditorSidebarOpened]);

	// Custom Blocks source: render the items server-side so the canvas matches the frontend (dynamic blocks, core's layout classes and CSS). Editor-only; the rendered HTML is never saved
	const { htmls, css } = useRenderedBlocks('/bicb/v1/render', 'blocks' === source ? (carousels || []).map(carousel => carousel?.content || '') : []);
	const viewAttributes = 'blocks' === source ? { ...attributes, carousels: (carousels || []).map((carousel, index) => ({ ...(carousel || {}), contentHtml: htmls[index] })) } : attributes;

	const CarouselEl = () => <Carousel attributes={viewAttributes} id={blockProps.id} initialSlide={activeIndex} isBackend={true} device={device} emptyText={__('Add content to this item from the Carousel Items panel.', 'b-carousel-block')} />

	return <>
		<Settings {...{ attributes, setAttributes, setActiveIndex }} />

		<div {...blockProps} id={blockProps.id}>
			<Style attributes={viewAttributes} id={blockProps.id} />
			{css && <style>{css}</style>}

			{!source ?
				<Selector title={__('Select Source', 'b-carousel-block')} items={sources} onSelect={val => setAttributes({ source: val, ...initialSourceAttributes(attributes, val) })} /> :
				!layout ?
					<Selector title={__('Select Layout', 'b-carousel-block')} items={layouts} onSelect={val => setAttributes({ layout: val })}>
						<Notice className='bicbLayoutsNotice' status='premium' isIcon={true}>
							{createInterpolateElement(__('The Masonry layout is available in <a>Carousel Block Pro</a>.', 'b-carousel-block'), { a: <a href={pricingUrl} target='_blank' rel='noopener noreferrer' /> })}
						</Notice>
					</Selector> :
					<CarouselEl />}
		</div>
	</>;
};
export default withSelect((select) => {
	return {
		isEditorSidebarOpened: !!select('core/edit-post')?.isEditorSidebarOpened(),
		device: select('core/editor')?.getDeviceType?.()?.toLowerCase() // Preview device: Swiper's breakpoints read the parent window, not the canvas iframe
	};
})(Edit);
