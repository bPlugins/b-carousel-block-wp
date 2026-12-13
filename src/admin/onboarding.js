import { __ } from '@wordpress/i18n';
import { createRoot } from 'react-dom/client';

import Onboarding from '../../../bpl-tools/Admin/Onboarding';

import './onboarding.scss';
import { dashboardInfo, onboardingInfo } from './utils/data';

document.addEventListener('DOMContentLoaded', () => {
	const onboardingEl = document.getElementById('bicbOnboarding');

	if (!onboardingEl) {
		return;
	}

	let info = {};
	try {
		info = JSON.parse(onboardingEl.dataset.info || '{}');
	} catch (e) {
		// eslint-disable-next-line no-console
		console.warn('Carousel Block: Invalid onboarding data', e);
	}

	const { nonce, values = {}, exitUrl, startUrl } = info;

	createRoot(onboardingEl).render(<Onboarding
		{...dashboardInfo(info)}
		steps={onboardingInfo(info)}
		values={values}
		ajaxAction='bicb_save_onboarding'
		nonce={nonce}
		exitUrl={exitUrl}
		finishButton={{ label: __('Create Your First Carousel', 'b-carousel-block'), url: startUrl }}
	/>);

	onboardingEl.removeAttribute('data-info');
});
