const fs = require('fs');
const path = require('path');
const defaultConfig = require('@wordpress/scripts/config/webpack.config');
const ESLintPlugin = require('eslint-webpack-plugin');

const plugins = defaultConfig.plugins.filter(p => {
	if (Object.values(p).length === 2 && Object.values(p)?.[1]['filename'] && Object.values(p)?.[1]['filename'] === '[name]-rtl.css') {
		return false;
	}
	return true;
});

// Swiper 14 (package.json). A normal `npm ci` installs it as "swiper" and needs nothing here. The bPlugins workspace
// links node_modules to a folder shared with other plugins that still use Swiper 11, so it installs Swiper 14 as
// "swiper14"; only then are the swiper imports pointed at it.
const swiperAlias = (() => {
	const modules = path.join(__dirname, 'node_modules');
	try {
		const { version } = JSON.parse(fs.readFileSync(path.join(modules, 'swiper', 'package.json'), 'utf8'));
		return !version.startsWith('14.') && fs.existsSync(path.join(modules, 'swiper14', 'package.json')) ? { swiper: 'swiper14' } : {};
	} catch {
		return {};
	}
})();

module.exports = {
	...defaultConfig,
	resolve: {
		...defaultConfig.resolve,
		alias: { ...defaultConfig.resolve?.alias, ...swiperAlias }
	},
	entry: {
		...defaultConfig.entry(),
		'admin/dashboard': './src/admin/dashboard.js',
		'admin/onboarding': './src/admin/onboarding.js',
		'template-library': './src/template-library/index.js'
	},
	plugins: [
		...plugins,
		new ESLintPlugin()
	],
	optimization: {}
};