/**
 * Drops JS POT entries that no shipped bundle contains, and points each kept entry at the bundles that do.
 *
 * Usage, from the plugin root, after ../bpl-tools/i18n/normalize-js-pot.js:
 *   node src/build-tools/prune-js-pot.js <text-domain>
 *
 * babel-plugin-makepot extracts strings from every module babel transpiles, before webpack tree-shakes them.
 * bpl-tools modules that are imported for one export therefore add strings the plugin never shows. A string is
 * kept when its msgid appears, as a JS string literal, in one of the build/ bundles. Kept entries get a
 * reference to every bundle that holds them, so `wp i18n make-json` files each string under the right script.
 *
 * Runs in place on languages/<text-domain>-js.pot. Not shipped (src/ is outside the zip).
 */
const fs = require('fs');
const path = require('path');

const domain = process.argv[2];

if (!domain) {
	// eslint-disable-next-line no-console
	console.error('Usage: node src/build-tools/prune-js-pot.js <text-domain>');
	process.exit(1);
}

const potPath = path.join(process.cwd(), `languages/${domain}-js.pot`);

const findBundles = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
	const file = path.join(dir, entry.name);
	if (entry.isDirectory()) {
		return findBundles(file);
	}
	return file.endsWith('.js') ? [file] : [];
});

const bundles = findBundles('build').map(file => ({ file: file.split(path.sep).join('/'), code: fs.readFileSync(file, 'utf8') }));

// A PO string: one or more quoted lines after the keyword, with C-style escapes
const readPoString = (lines, keyword) => {
	const start = lines.findIndex(line => line.startsWith(`${keyword} "`));
	if (-1 === start) {
		return null;
	}

	const parts = [lines[start].slice(keyword.length + 1)];
	for (let i = start + 1; i < lines.length && lines[i].startsWith('"'); i++) {
		parts.push(lines[i]);
	}

	return parts.map(part => JSON.parse(part)).join('');
};

// How a minifier writes the string: double quotes as JSON does, or single quotes when it contains double quotes
const literals = text => [JSON.stringify(text), `'${text.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n')}'`, `\`${text}\``];

const chunks = fs.readFileSync(potPath, 'utf8').split('\n\n');
const header = chunks.shift();

let dropped = 0;
const entries = chunks
	.map(entry => entry.trim())
	.filter(Boolean)
	.flatMap(entry => {
		const lines = entry.split('\n');
		const msgid = readPoString(lines, 'msgid');

		const found = null === msgid ? [] : bundles.filter(({ code }) => literals(msgid).some(literal => code.includes(literal)));
		if (!found.length) {
			dropped++;
			return [];
		}

		return [[...found.map(({ file }) => `#: ${file}:1`), ...lines.filter(line => !line.startsWith('#: '))].join('\n')];
	});

fs.writeFileSync(potPath, [header, ...entries].join('\n\n') + '\n');
// eslint-disable-next-line no-console
console.log(`Pruned JS POT: kept ${entries.length} strings found in build/, dropped ${dropped}.`);
