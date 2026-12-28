// Webpack loader for this plugin's copy of the shared icons (see webpack.config.js): the free plugin shows a star, a
// shield and an arrow instead of a crown and a padlock. bpl-tools itself is not changed.
const STAR_WIDE = "M272 16l58.8 119.1 131.4 19.1-95.1 92.7 22.5 130.9L272 316l-117.6 61.8 22.5-130.9-95.1-92.7 131.4-19.1z";
const STAR = "M12 3l2.6 5.6 6.1.6-4.6 4.1 1.3 6-5.4-3.1-5.4 3.1 1.3-6L3.3 9.2l6.1-.6z";
const SHIELD = "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z";
const ARROW = "M5.17 12V1.5M1.5 5.17 5.17 1.5l3.67 3.67";

const REPLACEMENTS = [
  [/m297 71\.2c9\.2[^"']*/g, STAR_WIDE],
  [/M3 17l3-9 4 5 2-7 2 7 4-5 3 9' \/>\s*<line x1='3' y1='21' x2='21' y2='21' \/>/g, `${STAR}' />`],
  [/M7 11V7a5 5 0 0110 0v4/g, SHIELD],
  [/<rect x=(['"])3\1 y=\1(11)\1 width=\1(18)\1 height=\1(11)\1 rx=\1(2)\1 ?\/>/g, ""],
  [/M2\.5 5\.16931[^"']*/g, ARROW],
];

module.exports = (source) => REPLACEMENTS.reduce((text, [search, replace]) => text.replace(search, replace), source);
