import { PanelRow, __experimentalUnitControl as UnitControl } from '@wordpress/components';

import { Device } from '../../../../../../bpl-tools/Components';

import { getDeviceValue } from '../../../Common/SwiperControls/resolveControls';
import { useDevice } from '../DeviceLabel';

const isObj = v => !!v && 'object' === typeof v && !Array.isArray(v);

/**
	* setDeviceValue( value, device, newValue ) => a plain value for desktop-only edits, else { desktop, tablet, mobile }
	*/
const setDeviceValue = (value, device, newValue) => {
	const isDeviceShape = isObj(value);
	if ('desktop' === device && !isDeviceShape) {
		return newValue;
	}
	return { ...(isDeviceShape ? value : { desktop: value }), [device]: newValue };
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
