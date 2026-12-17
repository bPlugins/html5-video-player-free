const defaultConfig = require("@wordpress/scripts/config/webpack.config.js");
const path = require("path");

// import ESLintPlugin from "eslint-webpack-plugin";
const ESLintPlugin = require("eslint-webpack-plugin");

const plugins = defaultConfig.plugins.filter((p) => {
  if (Object.values(p).length === 2 && Object.values(p)?.[1]["filename"] && Object.values(p)?.[1]["filename"] === "[name]-rtl.css") {
    return false;
  }
  return true;
});

// Shared styles (bpl-tools) @import Google Fonts. WordPress.org does not allow loading fonts from Google without
// consent, so the import is removed from every CSS file this plugin ships; the screens fall back to system fonts.
class StripRemoteFontImports {
  apply(compiler) {
    compiler.hooks.thisCompilation.tap("StripRemoteFontImports", (compilation) => {
      const { Compilation, sources } = compiler.webpack;
      compilation.hooks.processAssets.tap({ name: "StripRemoteFontImports", stage: Compilation.PROCESS_ASSETS_STAGE_OPTIMIZE_SIZE + 1 }, (assets) => {
        Object.keys(assets).filter((name) => name.endsWith(".css")).forEach((name) => {
          const css = assets[name].source().toString();
          const cleaned = css.replace(/@import\s+url\(\s*["']?https?:\/\/fonts\.(googleapis|gstatic)\.com[^)]*\)\s*;?/g, "");
          if (cleaned !== css) {
            compilation.updateAsset(name, new sources.RawSource(cleaned));
          }
        });
      });
    });
  }
}

const entry = {
  ...defaultConfig.entry(),
  admin: "./src/admin.ts",
  dashboard: "./src/dashboard/admin.js",
  onboarding: "./src/dashboard/onboarding.js",
  "blocks/blocks": "./src/blocks/blocks.ts",
  "blocks/view": "./src/blocks/view.tsx",
  "blocks/video-library": "./src/blocks/video-library/index.js",
};

module.exports = {
  ...defaultConfig,
  entry,
  resolve: {
    ...defaultConfig.resolve,
    alias: {
      ...defaultConfig.resolve?.alias,
      src: path.resolve(__dirname, "src"),
    },
  },
  plugins: [...plugins, new ESLintPlugin(), new StripRemoteFontImports()],
  optimization: {},
};
