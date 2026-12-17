import { addFilter } from '@wordpress/hooks';
import { createHigherOrderComponent } from '@wordpress/compose';
import { useSelect } from '@wordpress/data';
import { InspectorControls } from '@wordpress/block-editor';

import AnimationPanel from './AnimationPanel';
import getAnimationCSS from './styles';

/**
 * Element animations, editor side.
 *
 * Every block type gets a `bicbAnimation` attribute: { in: { effect, duration, delay } }.
 * It lives in the block comment only (no save-content props), so blocks stay valid; includes/Animation.php turns it into markup while the carousel renders.
 * The panel only shows inside the carousel's content modal: that nested editor has its own registry, and getModalSettings() puts `bicbAnimations` in its settings.
 */

addFilter('blocks.registerBlockType', 'bicb/animation/attribute', settings => {
	if (settings?.attributes?.bicbAnimation) {
		return settings;
	}

	return {
		...settings,
		attributes: {
			...(settings.attributes || {}),
			bicbAnimation: { type: 'object' }
		}
	};
});

const withAnimationPanel = createHigherOrderComponent(BlockEdit => props => {
	// Undefined everywhere but inside the content modal
	const animationSettings = useSelect(select => select('core/block-editor').getSettings().bicbAnimations, []);

	if (!animationSettings || !props.isSelected) {
		return <BlockEdit {...props} />;
	}

	return <>
		<BlockEdit {...props} />

		<InspectorControls>
			<AnimationPanel {...props} />
		</InspectorControls>
	</>;
}, 'withBicbAnimationPanel');

addFilter('editor.BlockEdit', 'bicb/animation/panel', withAnimationPanel);

/**
 * Settings for BlockContentModal: turns the Animation panel on and loads the keyframes into its canvas iframe.
 *
 * @returns Object
 */
export const getModalSettings = () => ({
	bicbAnimations: {},
	styles: [{ css: getAnimationCSS() }]
});

/**
 * Wraps a BlockContentModal: keeps Undo/Redo pressed inside the modal from reaching the host editor.
 * The nested editor has no history of its own, and the host's undo would revert the item's attribute while the modal keeps showing (and later re-saves) the undone change.
 * React events bubble through the modal's portal to here, before the host editor's shortcut provider sees them.
 */
const isUndoKey = e => (e.metaKey || e.ctrlKey) && !e.altKey && ['z', 'y'].includes(e.key?.toLowerCase());

export const ModalKeyGuard = ({ children }) => <div className='bicbModalKeyGuard' onKeyDown={e => isUndoKey(e) && e.stopPropagation()}>{children}</div>;
