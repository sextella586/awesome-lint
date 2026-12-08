import {lintRule} from 'unified-lint-rule';
import {visit} from 'unist-util-visit';

// The Awesome badge is a header image too, but it is covered by the `awesome-badge` rule.
const badgeUrlAllowList = new Set([
	'https://awesome.re',
	'https://github.com/sindresorhus/awesome',
]);

const badgeSourceUrlAllowList = new Set([
	'https://awesome.re/badge.svg',
	'https://awesome.re/badge-flat.svg',
	'https://awesome.re/badge-flat2.svg',
]);

const isSvgUrl = url => /\.svg$/i.test(url.split(/[?#]/)[0]);

// Raster images are considered high-DPI when the file name carries a `@2x`/`@3x` style suffix.
const isHighDpiUrl = url => /@\d+(?:\.\d+)?x/i.test(url);

const isAcceptableUrl = url => isSvgUrl(url) || isHighDpiUrl(url);

const getHtmlAttribute = (tag, name) => {
	const match = new RegExp(String.raw`${name}\s*=\s*(?:"([^"]*)"|'([^']*)')`, 'i').exec(tag);
	return match?.[1] ?? match?.[2];
};

const isAcceptableHtmlImage = tag => {
	const source = getHtmlAttribute(tag, 'src');
	if (!source) {
		return true;
	}

	if (badgeSourceUrlAllowList.has(source) || isAcceptableUrl(source)) {
		return true;
	}

	// A `srcset` with a high-DPI candidate makes the header image high-DPI, even when the
	// default `src` is not.
	const srcset = getHtmlAttribute(tag, 'srcset');
	if (srcset && /(?:^|,)\s*\S+\s+[23](?:\.\d+)?x\b/.test(srcset)) {
		return true;
	}

	return false;
};

const headerImageRule = lintRule('remark-lint:awesome-header-image', (ast, file) => {
	const checkMarkdownImage = (node, parent) => {
		if (badgeSourceUrlAllowList.has(node.url)) {
			return;
		}

		if (parent?.type === 'link' && badgeUrlAllowList.has(parent.url)) {
			return;
		}

		if (!isAcceptableUrl(node.url)) {
			file.message('Header image must be high-DPI or SVG', node);
		}
	};

	const checkHtml = node => {
		for (const match of node.value.matchAll(/<img\b[^>]*>/gi)) {
			if (!isAcceptableHtmlImage(match[0])) {
				file.message('Header image must be high-DPI or SVG', node);
			}
		}
	};

	// The header of an Awesome list is everything up to and including the main heading,
	// plus any HTML block directly following it (commonly a centered logo image).
	let seenMainHeading = false;
	for (const child of ast.children) {
		if (child.type === 'heading' && child.depth === 1) {
			seenMainHeading = true;
			visit(child, 'image', checkMarkdownImage);
			continue;
		}

		if (child.type === 'html') {
			checkHtml(child);
			continue;
		}

		if (seenMainHeading) {
			break;
		}
	}
});

export default headerImageRule;
