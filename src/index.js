import { registerBlockType } from '@wordpress/blocks';

import { setGoogleFonts } from '../../bpl-tools/utils/googleFonts';

import './editor.scss';
import './Animation/editor';
import './Layers/editor';
import metadata from './block.json';
import Edit from './Components/Backend/Edit';
import { carouselIcon } from './utils/icons';
import { getGoogleFonts } from './utils/data';

// No Google Fonts request (and a note instead of the "Load Google Font" toggle) until an administrator turned them on
setGoogleFonts(getGoogleFonts());

registerBlockType(metadata, {
	icon: carouselIcon,

	// Build in Functions
	edit: Edit,

	save: () => null
});