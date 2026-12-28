const defaultConfig = require("@wordpress/scripts/config/webpack.config.js");
const path = require("path");
const webpack = require("webpack");
const TerserPlugin = require("terser-webpack-plugin");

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

// Guided Setup uses the shared bpl-tools Onboarding wizard. Its Step component can draw "locked" Pro rows, which the
// free plugin never uses, so the free build swaps in src/dashboard/onboarding/Step.js (the same component without
// that branch) and drops the matching CSS rules. bpl-tools itself is not changed.
const ONBOARDING_DIR = path.join("bpl-tools", "Admin", "Onboarding");
const freeOnboardingStep = new webpack.NormalModuleReplacementPlugin(/^\.\/Step(\.js)?$/, (resource) => {
  if (path.normalize(resource.context).endsWith(ONBOARDING_DIR)) {
    resource.request = path.resolve(__dirname, "src/dashboard/onboarding/Step.js");
  }
});

class StripLockedOnboardingRules {
  apply(compiler) {
    compiler.hooks.thisCompilation.tap("StripLockedOnboardingRules", (compilation) => {
      const { Compilation, sources } = compiler.webpack;
      compilation.hooks.processAssets.tap({ name: "StripLockedOnboardingRules", stage: Compilation.PROCESS_ASSETS_STAGE_OPTIMIZE_SIZE + 1 }, (assets) => {
        Object.keys(assets).filter((name) => /^onboarding.*\.css$/.test(name)).forEach((name) => {
          const css = assets[name].source().toString();
          const cleaned = css.replace(/[^{}]*\.(?:featureRow\.locked|featureBadge\.isPro)[^{}]*\{[^{}]*\}/g, "");
          if (cleaned !== css) {
            compilation.updateAsset(name, new sources.RawSource(cleaned));
          }
        });
      });
    });
  }
}

// The minifier drops library licence comments together with the unused code they sit on, so each bundle gets a
// <bundle>.LICENSE.txt with the licence file of every npm package compiled into it (React Router, Immer, lucide-react,
// bp-utils and others). bpl-tools is not an npm package; its licence (GPL-2.0-or-later) is named in readme.txt.
class BundledLicenses {
  apply(compiler) {
    const fs = require("fs");
    const NM = `node_modules${path.sep}`;
    compiler.hooks.thisCompilation.tap("BundledLicenses", (compilation) => {
      const { Compilation, sources } = compiler.webpack;
      compilation.hooks.processAssets.tap({ name: "BundledLicenses", stage: Compilation.PROCESS_ASSETS_STAGE_ADDITIONS }, () => {
        for (const chunk of compilation.chunks) {
          const packages = new Map();
          const visit = (module) => {
            (module.modules || []).forEach(visit);
            const file = module.resource;
            const at = file ? file.lastIndexOf(NM) : -1;
            if (at < 0) return;
            const parts = file.slice(at + NM.length).split(path.sep);
            const name = parts[0].startsWith("@") ? `${parts[0]}/${parts[1]}` : parts[0];
            packages.set(name, path.join(file.slice(0, at + NM.length), ...name.split("/")));
          };
          for (const module of compilation.chunkGraph.getChunkModulesIterable(chunk)) visit(module);
          if (!packages.size) continue;

          const text = [...packages.keys()].sort().map((name) => {
            const dir = packages.get(name);
            const pkg = JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8"));
            const licenceFile = fs.readdirSync(dir).find((f) => /^licen[cs]e/i.test(f));
            const licence = licenceFile ? fs.readFileSync(path.join(dir, licenceFile), "utf8").trim() : `License: ${pkg.license || "see the package"}`;
            return `${name} ${pkg.version} (${pkg.license || "see below"})\n${pkg.homepage || ""}\n\n${licence}`;
          }).join("\n\n----------------------------------------------------------------\n\n");

          for (const file of chunk.files) {
            if (file.endsWith(".js")) {
              compilation.emitAsset(`${file}.LICENSE.txt`, new sources.RawSource(`Open-source packages compiled into ${path.basename(file)}:\n\n${text}\n`));
            }
          }
        }
      });
    });
  }
}

// Default texts of the shared Feature Comparison page that talk about "unlocking". The dashboard passes its own texts,
// so these are never shown; the build holds plain texts instead. bpl-tools itself is not changed.
const freeTextRule = {
  test: /bpl-tools[\\/]Admin[\\/]FeatureCompare[\\/].*\.js$/,
  enforce: "pre",
  use: [require.resolve("./scripts/free-text-loader.js")],
};

const freeIconsRule = {
  test: /bpl-tools[\\/](?:Admin[\\/])?utils[\\/]icons\.js$/,
  enforce: "pre",
  use: [require.resolve("./scripts/free-icons-loader.js")],
};

// Immer's error text uses a shortened link; the build holds the full address of the same page.
const fullLinksRule = {
  test: /immer[\\/]dist[\\/].*\.m?js$/,
  enforce: "pre",
  use: [require.resolve("./scripts/full-links-loader.js")],
};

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
  module: {
    ...defaultConfig.module,
    rules: [freeTextRule, freeIconsRule, fullLinksRule, ...defaultConfig.module.rules],
  },
  resolve: {
    ...defaultConfig.resolve,
    // bpl-tools sits next to this plugin and has no node_modules of its own in a clean
    // checkout; its imports (for example @dnd-kit) resolve from this plugin's packages.
    modules: [path.resolve(__dirname, "node_modules"), "node_modules"],
    alias: {
      ...defaultConfig.resolve?.alias,
      src: path.resolve(__dirname, "src"),
    },
  },
  plugins: [...plugins, new ESLintPlugin(), new StripRemoteFontImports(), freeOnboardingStep, new StripLockedOnboardingRules(), new BundledLicenses()],
  optimization: {
    // Webpack's default minifier, but keep the "translators:" comments so the
    // translation template explains each placeholder.
    minimizer: [new TerserPlugin({ terserOptions: { compress: { passes: 2 }, format: { comments: /translators:/i } } })],
  },
};
