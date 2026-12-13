import { useSelect } from '@wordpress/data';
import { PanelRow } from '@wordpress/components';

import { Device, Label } from '../../../../../bpl-tools/Components';

/**
 * The editor's preview device ('desktop', 'tablet' or 'mobile'); the Device switcher next to a label changes it.
 */
export const useDevice = () => useSelect(select => select('core/editor')?.getDeviceType?.()?.toLowerCase() || 'desktop', []);

/**
 * Label row with the Device switcher, for controls that edit { desktop, tablet, mobile } values.
 *
 * @props className (optional): 'mt20' (String)
 * @props children (required): Label text (Node)
 */
const DeviceLabel = ({ className = 'mt20', children }) => <PanelRow className={className}>
	<Label className='mb5'>{children}</Label>
	<Device />
</PanelRow>;
export default DeviceLabel;
