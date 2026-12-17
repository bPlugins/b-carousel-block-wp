import { __ } from '@wordpress/i18n';
import { PanelRow, __experimentalUnitControl as UnitControl } from '@wordpress/components';

import { Device, Label } from '../../../../../../bpl-tools/Components';
import { pxUnit, perUnit, emUnit } from '../../../../../../bpl-tools/utils/options';

import { getDeviceBox, getDeviceValue } from '../../../Common/SwiperControls/resolveControls';
import { useDevice } from '../DeviceLabel';

const SIDES = ['top', 'right', 'bottom', 'left'];
const isObj = v => !!v && 'object' === typeof v && !Array.isArray(v);
const pickSides = (box = {}) => SIDES.reduce((acc, side) => ({ ...acc, [side]: box?.[side] || '' }), {});

/**
	* setDeviceBox( box, device, side, value ) => the next customPosition
	* Desktop-only edits keep the old flat { top, right, bottom, left }; the first tablet/mobile edit moves it to { desktop, tablet, mobile }.
	*/
export const setDeviceBox = (box, device, side, value) => {
	const current = isObj(box) ? box : {};
	const isDeviceShape = isObj(current.desktop) || isObj(current.tablet) || isObj(current.mobile);

	if ('desktop' === device && !isDeviceShape) {
		return { ...pickSides(current), [side]: value };
	}

	const next = { desktop: isObj(current.desktop) ? current.desktop : pickSides(current) };
	['tablet', 'mobile'].forEach(d => isObj(current[d]) && (next[d] = current[d]));
	next[device] = { ...(next[device] || {}), [side]: value };

	return next;
}

/**
	* setDeviceValue( value, device, newValue ) => a plain value for desktop-only edits, else { desktop, tablet, mobile }
	*/
export const setDeviceValue = (value, device, newValue) => {
	const isDeviceShape = isObj(value);
	if ('desktop' === device && !isDeviceShape) {
		return newValue;
	}
	return { ...(isDeviceShape ? value : { desktop: value }), [device]: newValue };
}

/**
	* DeviceOffsets
	*
	* Offsets of a 'custom' navigation/pagination position for the editor's preview device. Tablet and mobile inherit the larger
	* device until one of their sides is set; then that device's box is used whole (unset sides are `auto`).
	*
	* @props value: customPosition, flat or { desktop, tablet, mobile } (Object)
	* @props onChange: (nextCustomPosition) => void (Function)
	*/
export const DeviceOffsets = ({ value = {}, onChange }) => {
	const device = useDevice();
	const own = 'desktop' === device ? getDeviceBox(value, 'desktop') : (isObj(value?.[device]) ? value[device] : {});
	const inherited = getDeviceBox(value, 'mobile' === device ? 'tablet' : 'desktop');

	const sides = [
		{ key: 'top', label: __('Top:', 'b-carousel-block') },
		{ key: 'right', label: __('Right:', 'b-carousel-block') },
		{ key: 'bottom', label: __('Bottom:', 'b-carousel-block') },
		{ key: 'left', label: __('Left:', 'b-carousel-block') }
	];

	return <>
		<PanelRow className='mt20'>
			<Label className=''>{__('Offsets:', 'b-carousel-block')}</Label>
			<Device />
		</PanelRow>

		{sides.map(({ key, label }) => <UnitControl key={key} className='mt10' label={label} labelPosition='left' value={own?.[key] || ''} placeholder={'desktop' === device ? '' : inherited[key] || __('Auto', 'b-carousel-block')} onChange={val => onChange(setDeviceBox(value, device, key, val))} units={[pxUnit(), perUnit(), emUnit()]} />)}

		{'desktop' !== device && <small>{__('Leave every side empty to use the larger screen\'s offsets.', 'b-carousel-block')}</small>}
	</>;
}

/**
	* DeviceUnit
	*
	* A UnitControl for a value that can differ per device (plain = desktop, inherited by tablet and mobile).
	*
	* @props label: (String)
	* @props value: plain value or { desktop, tablet, mobile } (String|Object)
	* @props defaultValue: shown for desktop when unset (String)
	* @props onChange: (nextValue) => void (Function)
	* @props units: (Array)
	*/
export const DeviceUnit = ({ className = '', label, value, defaultValue = '', onChange, units }) => {
	const device = useDevice();
	const own = isObj(value) ? value[device] : ('desktop' === device ? value : '');
	const inherited = getDeviceValue(value, 'mobile' === device ? 'tablet' : 'desktop') || defaultValue;

	return <UnitControl className={className} label={<PanelRow>
		{label}
		<Device />
	</PanelRow>} value={own || ('desktop' === device ? defaultValue : '')} placeholder={'desktop' === device ? '' : inherited} onChange={val => onChange(setDeviceValue(value, device, val))} units={units} />;
}
