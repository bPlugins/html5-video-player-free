// bpl-tools calls __() without a text domain. This build step gives those strings this plugin's domain,
// so they are translated with the plugin's own translations (bpl-tools/i18n/readme.md).
module.exports = {
	presets: ['@wordpress/babel-preset-default'],
	plugins: [
		['../bpl-tools/i18n/babel-plugin-text-domain', { domain: 'html5-video-player' }],
	],
};
