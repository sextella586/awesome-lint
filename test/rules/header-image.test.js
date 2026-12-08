import {describe, it} from 'node:test';
import assert from 'node:assert/strict';
import remarkLint from 'remark-lint';
import lint from '../_lint.js';
import headerImageRule from '../../rules/header-image.js';

describe('rules › header-image', () => {
	const config = {
		plugins: [
			remarkLint,
			headerImageRule,
		],
	};

	it('header-image - low-DPI image in heading', async () => {
		const messages = await lint({config, filename: 'test/fixtures/header-image/error0.md'});
		assert.deepEqual(messages, [
			{
				line: 1,
				ruleId: 'awesome-header-image',
				message: 'Header image must be high-DPI or SVG',
			},
		]);
	});

	it('header-image - low-DPI HTML image before heading', async () => {
		const messages = await lint({config, filename: 'test/fixtures/header-image/error1.md'});
		assert.deepEqual(messages, [
			{
				line: 1,
				ruleId: 'awesome-header-image',
				message: 'Header image must be high-DPI or SVG',
			},
		]);
	});

	it('header-image - success (SVG in heading)', async () => {
		const messages = await lint({config, filename: 'test/fixtures/header-image/success0.md'});
		assert.deepEqual(messages, []);
	});

	it('header-image - success (high-DPI image in heading)', async () => {
		const messages = await lint({config, filename: 'test/fixtures/header-image/success1.md'});
		assert.deepEqual(messages, []);
	});

	it('header-image - success (SVG HTML image before heading)', async () => {
		const messages = await lint({config, filename: 'test/fixtures/header-image/success2.md'});
		assert.deepEqual(messages, []);
	});

	it('header-image - success (no header image)', async () => {
		const messages = await lint({config, filename: 'test/fixtures/header-image/success3.md'});
		assert.deepEqual(messages, []);
	});

	it('header-image - success (HTML image with high-DPI srcset after heading)', async () => {
		const messages = await lint({config, filename: 'test/fixtures/header-image/success4.md'});
		assert.deepEqual(messages, []);
	});
});
