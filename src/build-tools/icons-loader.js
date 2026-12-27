/**
 * Webpack pre-loader for the bpl-tools files that hold a crown or a padlock.
 *
 * Nothing in this plugin is locked, so its interface shows neither. The loader rewrites the
 * `const <name> = <svg>…</svg>` declarations listed below to the markup of an icon from src/utils/icons.js,
 * keeping the name, so every place that uses them gets the new icon whatever bpl-tools version the plugin is
 * built from, while bpl-tools itself stays unchanged:
 *   crownIcon (inspector notices, template library, dashboard Welcome page) => trendUpIcon
 *   lockIcon ("Secure checkout" on the Pricing page) => shieldIcon
 *   lockIcon (the template library's "Only an administrator can connect" note) => infoIcon
 *
 * It throws when a declaration is missing, so a change in bpl-tools can't bring an icon back unnoticed.
 */
const fs = require('fs');
const path = require('path');

const ICONS = path.resolve(__dirname, '../utils/icons.js');

// File => { bpl-tools icon: icon from src/utils/icons.js }
const REPLACEMENTS = [
	[/[\\/]Admin[\\/]utils[\\/]icons\.js$/, { crownIcon: 'trendUpIcon', lockIcon: 'shieldIcon' }],
	[/[\\/]Consent\.js$/, { lockIcon: 'infoIcon' }],
	[/[\\/]utils[\\/]icons\.js$/, { crownIcon: 'trendUpIcon' }]
];

const declaration = name => new RegExp(`(const ${name}\\s*=\\s*)(<svg[\\s\\S]*?</svg>);?`);

module.exports = function iconsLoader(source) {
	this.addDependency(ICONS);

	const icons = fs.readFileSync(ICONS, 'utf8');
	const [, names] = REPLACEMENTS.find(([file]) => file.test(this.resourcePath));

	return Object.entries(names).reduce((code, [from, to]) => {
		const [, , svg] = icons.match(declaration(to)) || [];
		if (!svg) {
			throw new Error(`icons-loader: no \`const ${to} = <svg>…</svg>\` in ${ICONS}`);
		}
		if (!declaration(from).test(code)) {
			throw new Error(`icons-loader: no \`const ${from} = <svg>…</svg>\` in ${this.resourcePath}; update the loader for the new bpl-tools file`);
		}

		return code.replace(declaration(from), (_match, start) => `${start}${svg};`);
	}, source);
};
