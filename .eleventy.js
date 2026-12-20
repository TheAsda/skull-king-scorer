import { execSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import Image from '@11ty/eleventy-img';
import esbuild from 'esbuild';

await Image('./favicon-inkscape.svg', {
  widths: [32, 128, 192, 256, 512],
  outputDir: 'src/assets/generated',
  formats: ['png'],
  useCache: false,
  filenameFormat: (id, src, width, format) => `icon-${width}.${format}`,
});
await Image('./favicon-inkscape.svg', {
  widths: [32, 128, 192, 256, 512],
  outputDir: 'src/assets/generated',
  formats: ['png'],
  formatHooks: {
    png(sharp) {
      const roundedCorners = Buffer.from(
        `<svg width="${this.width}" height="${this.width}">
        <circle cx="${this.width / 2}" cy="${this.width / 2}" r="${
          this.width / 2
        }" fill="white" />
      </svg>`
      );
      return sharp
        .composite([
          { input: roundedCorners, top: 0, left: 0, blend: 'dest-in' },
        ])
        .toBuffer();
    },
  },
  useCache: false,
  filenameFormat: (id, src, width, format) => `icon-rounded-${width}.${format}`,
});

/** @param {import("@11ty/eleventy").UserConfig} eleventyConfig */
export default (eleventyConfig) => {
  // Keep the old URLs working for cached pages during a deployment.
  eleventyConfig.addPassthroughCopy('./src/**/*.css');
  eleventyConfig.addWatchTarget('./src/**/*.css');
  eleventyConfig.addFilter('inlineCss', async (file) => {
    const css = await readFile(`./src${file}`, 'utf8');
    // Inline URLs resolve against the page, including on nested routes.
    const assets = eleventyConfig.getFilter('url')('/assets/');
    const rebased = css.replace(/url\((['"]?)(?:\.\.\/)*assets\//g, `url($1${assets}`);
    const { code } = await esbuild.transform(rebased, {
      loader: 'css',
      minifyWhitespace: true,
      supported: { nesting: false },
    });
    return code;
  });

  eleventyConfig.addPassthroughCopy('./src/**/*.js');
  eleventyConfig.addWatchTarget('./src/**/*.js');

  eleventyConfig.addTemplateFormats('ts');
  eleventyConfig.addExtension('ts', {
    outputFileExtension: 'js',
    compile: async function (inputContent, inputPath) {
      if (inputPath.endsWith('.ts')) {
        eleventyConfig.logger.message(
          `Transforming typescript file ${inputPath}`
        );
        let result = esbuild.transform(inputContent, {
          loader: 'ts',
          target: 'esnext',
        });

        return async () => (await result).code;
      }
      return inputContent;
    },
  });

  //#region nunjucks templates precompilation
  eleventyConfig.on('eleventy.before', async (config) => {
    const output = execSync(
      'npx nunjucks-precompile src/templates --include "\\.njk"'
    );
    await writeFile('./src/scripts/templates.js', output);
    eleventyConfig.logger.message(
      'Templates precompiled into src/scripts/templates.js'
    );
  });
  eleventyConfig.addWatchTarget('./src/templates/*.njk');
  eleventyConfig.watchIgnores.add('./src/scripts/templates.js');
  eleventyConfig.ignores.add('./src/templates/*.njk');
  //#endregion

  eleventyConfig.addPassthroughCopy('./src/assets/**/*.png');
  eleventyConfig.addPassthroughCopy('./src/assets/**/*.webp');
  eleventyConfig.addPassthroughCopy({
    'node_modules/nunjucks/browser/nunjucks-slim.min.js': 'scripts/nunjucks-slim.min.js',
    'node_modules/nunjucks/LICENSE': 'scripts/nunjucks-LICENSE.txt',
  });
  for (const font of ['alegreya', 'golos-text']) {
    const dir = `node_modules/@fontsource-variable/${font}`;
    eleventyConfig.addPassthroughCopy({
      [`${dir}/LICENSE`]: `assets/fonts/${font}-LICENSE.txt`,
    });
    for (const subset of ['cyrillic', 'latin']) {
      const filename = `${font}-${subset}-wght-normal.woff2`;
      eleventyConfig.addPassthroughCopy({
        [`${dir}/files/${filename}`]: `assets/fonts/${filename}`,
      });
    }
  }
  eleventyConfig.addWatchTarget('./src/assets');

  return {
    dir: {
      input: 'src',
      output: 'public',
    },
  };
};
