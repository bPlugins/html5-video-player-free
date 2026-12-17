// Editor side of the "Video Library" block (html5-player/video-library). The block is rendered on the server
// (inc/Services/VideoLibrary.php); this gives it its settings and a server-rendered preview on every supported
// WordPress version (core's own autoRegister support exists only from WordPress 7.0).
import { registerBlockType } from '@wordpress/blocks';
import { InspectorControls, useBlockProps } from '@wordpress/block-editor';
import { PanelBody, SelectControl, RangeControl, ToggleControl } from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { store as coreStore } from '@wordpress/core-data';
import ServerSideRender from '@wordpress/server-side-render';
import { __ } from '@wordpress/i18n';
import metadata from '../../../inc/blocks/video-library/block.json';

const Edit = ({ attributes, setAttributes }) => {
	const { category, layout, columns, limit, orderby, order, titles } = attributes;
	const terms = useSelect(
		(select) => select(coreStore).getEntityRecords('taxonomy', 'h5vp_video_cat', { per_page: 100, hide_empty: false, context: 'view' }),
		[]
	);
	const categories = [
		{ label: __('— Choose a category —', 'html5-video-player'), value: '' },
		...(terms || []).map((term) => ({ label: term.name, value: term.slug })),
	];

	return (
		<>
			<InspectorControls>
				<PanelBody title={__('Video Library', 'html5-video-player')}>
					<SelectControl
						label={__('Video category', 'html5-video-player')}
						help={__('Sort players into categories in Html5 Video Player > Video Categories.', 'html5-video-player')}
						value={category}
						options={categories}
						onChange={(value) => setAttributes({ category: value })}
					/>
					<SelectControl
						label={__('Layout', 'html5-video-player')}
						value={layout}
						options={[
							{ label: __('Grid', 'html5-video-player'), value: 'grid' },
							{ label: __('List', 'html5-video-player'), value: 'list' },
						]}
						onChange={(value) => setAttributes({ layout: value })}
					/>
					{'grid' === layout && (
						<RangeControl label={__('Columns', 'html5-video-player')} value={columns} min={1} max={6} onChange={(value) => setAttributes({ columns: value || 3 })} />
					)}
					<RangeControl label={__('Number of videos', 'html5-video-player')} value={limit} min={1} max={60} onChange={(value) => setAttributes({ limit: value || 12 })} />
					<SelectControl
						label={__('Order by', 'html5-video-player')}
						value={orderby}
						options={[
							{ label: __('Date', 'html5-video-player'), value: 'date' },
							{ label: __('Title', 'html5-video-player'), value: 'title' },
							{ label: __('Menu order', 'html5-video-player'), value: 'menu_order' },
							{ label: __('Random', 'html5-video-player'), value: 'rand' },
						]}
						onChange={(value) => setAttributes({ orderby: value })}
					/>
					<SelectControl
						label={__('Order', 'html5-video-player')}
						value={order}
						options={[
							{ label: __('Descending', 'html5-video-player'), value: 'DESC' },
							{ label: __('Ascending', 'html5-video-player'), value: 'ASC' },
						]}
						onChange={(value) => setAttributes({ order: value })}
					/>
					<ToggleControl label={__('Show titles', 'html5-video-player')} checked={!!titles} onChange={(value) => setAttributes({ titles: value })} />
				</PanelBody>
			</InspectorControls>
			<div {...useBlockProps()}>
				<ServerSideRender block={metadata.name} attributes={attributes} />
			</div>
		</>
	);
};

registerBlockType(metadata, {
	edit: Edit,
	save: () => null,
});
