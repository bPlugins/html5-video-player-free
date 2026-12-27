// Webpack loader for this plugin's copy of the shared Feature Comparison page (see webpack.config.js).
const REPLACEMENTS = [
  ["'Ready to unlock everything?'", "'Want the Pro features?'"],
  ["'See exactly what unlocks when you upgrade.'", "'The Pro column lists what the Pro version adds.'"],
];

module.exports = (source) => REPLACEMENTS.reduce((text, [search, replace]) => text.split(search).join(replace), source);
