// Block settings come from post content, so only the values the plugin's own controls set may reach CSS.
// The same rules run in PHP: h5vp_css_size(), h5vp_css_color() and h5vp_clean_styles() in inc/functions.php.

const LENGTH = '(?:\\d+\\.?\\d*|\\.\\d+)(?:%|[a-z]{1,5})?';
const SIZES = new RegExp(`^${LENGTH}(?:\\s+${LENGTH}){0,3}$`, 'i');
const SIZE_WORDS = /^(?:auto|none|fit-content|min-content|max-content)$/i;
const SIZE_MATH = /^(?:calc|min|max|clamp)\([\d\s.+\-*/%,()a-z]+\)$/i;

/** A size: "100%", "500px", "4px 8px", "auto" or "calc(100% - 20px)". Anything else gives ''. */
export function cssSize(value: unknown): string {
	if (typeof value !== 'string' && typeof value !== 'number') return '';
	const size = String(value).trim();
	if (size.length > 100) return '';
	if (SIZES.test(size) || SIZE_WORDS.test(size)) return size;
	// Only the CSS math functions may be nested, never one that loads a file.
	const isMath = SIZE_MATH.test(size) && (size.match(/[a-z]+(?=\s*\()/gi) || []).every((name) => /^(?:calc|min|max|clamp)$/i.test(name));
	return isMath ? size : '';
}

const COLOR = /^(?:#[0-9a-f]{3,8}|[a-z]{3,30}|(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\([\d\s.,%/+\-a-z]+\)|var\(\s*--wp--[a-z0-9_-]+\s*\))$/i;

/** A colour: hex, a colour name, rgb()/hsl() and the like, or a theme palette colour. Anything else gives ''. */
export function cssColor(value: unknown): string {
	if (typeof value !== 'string') return '';
	const color = value.trim();
	return color.length <= 100 && COLOR.test(color) ? color : '';
}

const cssOverflow = (value: unknown): string => (typeof value === 'string' && /^(?:visible|hidden|clip|auto|scroll)$/i.test(value.trim()) ? value.trim() : '');

const PROPERTIES: Record<string, (value: unknown) => string> = {
	width: cssSize,
	'max-width': cssSize,
	'border-radius': cssSize,
	overflow: cssOverflow,
	'--plyr-color-main': cssColor,
};

/** The safe value of one style setting, or '' when the property or its value is not one the plugin sets. */
export function cssDeclaration(property: string, value: unknown): string {
	return Object.prototype.hasOwnProperty.call(PROPERTIES, property) ? PROPERTIES[property](value) : '';
}

/** The player parts that can be styled, as a selector. Other keys give ''. */
export function cssSelector(key: string): string {
	const name = key.trim().replace(/^\./, '');
	return name === 'plyr_wrapper' || name === 'plyr' ? `.${name}` : '';
}
