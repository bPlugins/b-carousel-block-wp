import { useEffect } from 'react';
import { addFilter } from '@wordpress/hooks';
import { createHigherOrderComponent } from '@wordpress/compose';
import { useSelect } from '@wordpress/data';
import { InspectorControls } from '@wordpress/block-editor';
import { registerBlockStyle, unregisterBlockStyle } from '@wordpress/blocks';

import LayerPanel from './LayerPanel';
import getLayerMarkup from './markup';
import { outlineStyle, outlineBlocks, devices } from './options';
import { useLayerDevice } from './device';

/**
 * Layers, editor side.
 *
 * Every block type gets a `bicbLayer` attribute: { action, index, decorative, hide: { desktop|tablet|mobile: Boolean } } (the Premium version adds more keys; they are kept but ignored here).
 * hide sets display: none at the plugin breakpoints.
 * Like bicbAnimation it lives in the block comment only, so blocks stay valid; includes/Layers.php turns it into markup while the carousel renders.
 * The panel, the in-place preview and the Outline block style only exist inside the carousel's content modal, whose settings carry `bicbLayers`.
 */

addFilter('blocks.registerBlockType', 'bicb/layers/attribute', settings => {
	if (settings?.attributes?.bicbLayer) {
		return settings;
	}

	return {
		...settings,
		attributes: {
			...(settings.attributes || {}),
			bicbLayer: { type: 'object' }
		}
	};
});

// The Outline style is registered while a content modal is open, so it never shows up in the style picker of the main editor (its CSS only applies inside carousel content anyway)
let outlineUsers = 0;

const useOutlineStyle = isEnabled => {
	useEffect(() => {
		if (!isEnabled) {
			return;
		}

		0 === outlineUsers++ && outlineBlocks.forEach(name => registerBlockStyle(name, outlineStyle));

		return () => {
			0 === --outlineUsers && outlineBlocks.forEach(name => unregisterBlockStyle(name, outlineStyle.name));
		};
	}, [isEnabled]);
};

const withLayerPanel = createHigherOrderComponent(BlockEdit => props => {
	// Undefined everywhere but inside the content modal
	const layerSettings = useSelect(select => select('core/block-editor').getSettings().bicbLayers, []);

	useOutlineStyle(!!layerSettings);

	if (!layerSettings || !props.isSelected) {
		return <BlockEdit {...props} />;
	}

	return <>
		<BlockEdit {...props} />

		<InspectorControls>
			<LayerPanel {...props} />
		</InspectorControls>
	</>;
}, 'withBicbLayerPanel');

addFilter('editor.BlockEdit', 'bicb/layers/panel', withLayerPanel);

// Faded, not removed: a block hidden on the previewed device stays selectable
const hiddenPreviewStyle = { opacity: 0.3, outline: '1px dashed currentColor', outlineOffset: '2px' };

// Previews the layer on the editable block itself: the same classes the frontend gets (the click action stays frontend-only).
// The hide classes are left out (their media queries would read the canvas iframe's width and could make the block unreachable); the block fades instead while the Layer panel's device hides it
const withLayerPreview = createHigherOrderComponent(BlockListBlock => props => {
	const layerSettings = useSelect(select => select('core/block-editor').getSettings().bicbLayers, []);
	const device = useLayerDevice();
	const layer = layerSettings ? props.attributes?.bicbLayer : null;

	if (!layer || 'object' !== typeof layer) {
		return <BlockListBlock {...props} />;
	}

	const markup = getLayerMarkup(layer);
	const classes = (markup?.classes || []).filter(name => !/^bicbLayerHide/.test(name));
	const isHidden = devices.includes(device) && true === layer.hide?.[device];

	if (!markup && !isHidden) {
		return <BlockListBlock {...props} />;
	}

	const { wrapperProps = {} } = props;

	return <BlockListBlock {...props} className={[props.className, ...classes].filter(Boolean).join(' ')} wrapperProps={isHidden ? { ...wrapperProps, style: { ...(wrapperProps.style || {}), ...hiddenPreviewStyle } } : wrapperProps} />;
}, 'withBicbLayerPreview');

addFilter('editor.BlockListBlock', 'bicb/layers/preview', withLayerPreview);

/**
 * Adds the Layers settings to BlockContentModal's settings: turns on the Layer panel and the Outline style.
 *
 * @param settings (required): The modal settings so far, e.g. the Animation module's getModalSettings() (Object)
 * @returns Object
 */
export const withLayersSettings = (settings = {}) => ({
	...settings,
	bicbLayers: {},
	styles: [...(settings.styles || []), { css: '.bPlBlockContentArea .is-style-bicbOutline{-webkit-text-fill-color:transparent;-webkit-text-stroke:max(1px,0.025em) currentColor}' }] // The Outline style in the canvas iframe, whatever block stylesheets it loads
});
