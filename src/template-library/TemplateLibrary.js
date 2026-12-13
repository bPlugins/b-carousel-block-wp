import { __ } from '@wordpress/i18n';

import BPLTemplateLibrary from '../../../bpl-tools/TemplateLibrary';

import { carouselIcon } from '../utils/icons';
import { pricingUrl } from '../utils/data';

/**
 * Plugin-specific TemplateLibrary wrapper for Carousel Block
 * Provides all plugin-specific configuration and translations
 */
const TemplateLibrary = () => {
	const nonce = bicbtemplatenonce;
	// Printed by PHP: whether an administrator has connected the library, and whether this user may
	const { granted = false, canGrant = false } = 'undefined' !== typeof bicbtemplateconsent ? bicbtemplateconsent : {};

	return <BPLTemplateLibrary
		prefix='bicb'
		logo={carouselIcon}
		buttonLabel={__('Template Library', 'b-carousel-block')}
		modalTitle={__('Templates Library', 'b-carousel-block')}

		types={['patterns']}

		pricingUrl={pricingUrl}

		ajaxActionMain='bicb_templates_main'
		ajaxActionTemplates='bicb_templates'
		ajaxActionImport='bicb_template_import'
		ajaxActionCounts='bicb_template_counts'

		// The import request carries the template's ID only: the PHP fetches the template itself to copy its images,
		// or answers without markup and the copy in the editor is inserted
		sendContent={false}

		nonce={nonce}

		// Nothing is requested from the template server until the library is connected
		consent={{
			granted,
			canGrant,
			ajaxAction: 'bicb_template_consent',
			host: 'templates.bplugins.com',
			termsUrl: 'https://bplugins.com/terms-of-service/',
			privacyUrl: 'https://bplugins.com/privacy-policy/'
		}}
	/>;
};
export default TemplateLibrary;
