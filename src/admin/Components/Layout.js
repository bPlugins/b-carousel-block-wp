import { __ } from '@wordpress/i18n';
import { Outlet, Link, useLocation } from 'react-router-dom';

// The free variant: the header's buttons need no plan flag
import Header from '../../../../bpl-tools/Admin/Header/Free';

const navigation = [
	{ name: __('Welcome', 'b-carousel-block'), href: '/welcome' },
	{ name: __('Demos', 'b-carousel-block'), href: '/demos' },
	{ name: __('Pricing', 'b-carousel-block'), href: '/pricing' },
	{ name: __('Feature Comparison', 'b-carousel-block'), href: '/feature-comparison' },
	{ name: __('Settings', 'b-carousel-block'), href: '/settings' }
];

const Layout = (props) => {
	const { setupUrl } = props;

	const location = useLocation();

	return <div className='bPlDashboard'>
		<Header {...props}>
			<nav className='bPlDashboardNav'>
				{navigation?.map((item, index) => <Link
					key={index}
					to={item.href}
					className={`navLink ${location.pathname === item.href ? 'active' : ''}`}
				>
					{item.name}
				</Link>)}

				{/* The setup wizard is its own full-screen admin page, not a dashboard route */}
				{setupUrl && <a className='navLink' href={setupUrl}>{__('Setup Guide', 'b-carousel-block')}</a>}
			</nav>
		</Header>

		<main className='bPlDashboardMain'>
			<Outlet />
		</main>
	</div>
}
export default Layout;
