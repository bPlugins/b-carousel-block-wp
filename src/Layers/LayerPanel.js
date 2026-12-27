import { __, sprintf } from '@wordpress/i18n';
import { PanelBody, SelectControl, ToggleControl, Button, __experimentalNumberControl as NumberControl } from '@wordpress/components';
import { produce } from 'immer';

import { Label, Notice } from '../../../bpl-tools/Components';

import { devices, actions, limits } from './options';
import { useLayerDevice, setLayerDevice } from './device';

const deviceIcons = { desktop: 'desktop', tablet: 'tablet', mobile: 'smartphone' };

const deviceLabels = {
	desktop: __('Desktop', 'b-carousel-block'),
	tablet: __('Tablet', 'b-carousel-block'),
	mobile: __('Mobile', 'b-carousel-block')
};

// Picks which device's visibility the toggle edits, and which device the canvas previews
// A plain group: ButtonGroup is deprecated since WP 6.8 and logs a warning
const DeviceTabs = ({ value, onChange }) => <div className='bicbLayerDevices' role='group' aria-label={__('Device', 'b-carousel-block')} style={{ display: 'flex' }}>
	{devices.map(device => <Button key={device} size='small' icon={deviceIcons[device]} label={deviceLabels[device]} showTooltip isPressed={value === device} onClick={() => onChange(device)} />)}
</div>;

/**
 * Layer panel for a block inside the carousel's content modal.
 *
 * @props attributes, setAttributes: From BlockEdit
 */
const LayerPanel = ({ attributes, setAttributes }) => {
	// Other keys of the attribute (saved by the Premium version) are kept as they are
	const layer = attributes.bicbLayer || {};
	const { action = 'none', index = 0, hide = {} } = layer;
	const device = useLayerDevice();

	const update = (key, val) => setAttributes({ bicbLayer: produce(layer, draft => { draft[key] = val; }) });
	const updateHide = val => update('hide', { ...(hide && 'object' === typeof hide ? hide : {}), [device]: val });

	const hasLayer = !!attributes.bicbLayer && Object.keys(attributes.bicbLayer).length > 0;

	const hiddenOn = devices.filter(d => true === hide?.[d]).map(d => deviceLabels[d]);

	return <PanelBody className='bPlPanelBody bicbLayerPanel' title={__('Layer', 'b-carousel-block')} initialOpen={hasLayer}>
		{/* Hides the block at the plugin breakpoints (desktop > 1024px, tablet 641–1024px, mobile ≤ 640px) */}
		<div className='bPlMT10' style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
			<Label className=''>{__('Visibility', 'b-carousel-block')}</Label>
			<DeviceTabs value={device} onChange={setLayerDevice} />
		</div>

		<ToggleControl className='bPlMT10' label={sprintf(/* translators: %s: Device name, e.g. Mobile. */ __('Hide on %s', 'b-carousel-block'), deviceLabels[device])} checked={true === hide?.[device]} onChange={updateHide} />
		<small>{true === hide?.[device] ? __('Faded in the canvas while this device is picked.', 'b-carousel-block') : __('Desktop is wider than 1024px, tablet 641–1024px, mobile 640px and below.', 'b-carousel-block')}</small>
		{hiddenOn.length > 0 && <small style={{ display: 'block' }}><strong>{sprintf(/* translators: %s: Device names, e.g. Tablet, Mobile. */ __('Hidden on: %s', 'b-carousel-block'), hiddenOn.join(', '))}</strong></small>}

		<SelectControl className='bPlMT20' label={__('Click Action', 'b-carousel-block')} value={action} onChange={val => update('action', val)} options={actions} />
		<small>{__('Clicking the block moves the carousel.', 'b-carousel-block')}</small>

		{'none' === action && <ToggleControl className='bPlMT10' label={__('Decorative', 'b-carousel-block')} help={__('Hides the block from screen readers.', 'b-carousel-block')} checked={!!layer.decorative} onChange={val => update('decorative', val)} />}

		{'goto' === action && <NumberControl className='bPlMT10' label={__('Slide Number', 'b-carousel-block')} value={(parseInt(index, 10) || 0) + 1} min={1} max={limits.index.max + 1} onChange={val => update('index', Math.max(0, (parseInt(val, 10) || 1) - 1))} />}

		{hasLayer && <Button className='bPlMT20' variant='secondary' isDestructive onClick={() => setAttributes({ bicbLayer: undefined })}>{__('Reset Layer', 'b-carousel-block')}</Button>}

		<Notice status='premium' isIcon={true}>{__('Free positioning with per-device offsets (auto and calc() too), width, z-index, overflow, overlapping the next slides, move, rotate, blend mode, mouse parallax and slide parallax are available in Carousel Block Pro. A decorative block (no text) placed absolutely with Pro stays hidden here; text blocks stay in the flow.', 'b-carousel-block')}</Notice>
	</PanelBody>;
};
export default LayerPanel;
