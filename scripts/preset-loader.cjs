const { resolve } = require("node:path");
const { pathToFileURL } = require("node:url");

const presetsModule = pathToFileURL(resolve(__dirname, "presets.ts")).href;

module.exports = async function presetLoader(source) {
  const { inlineLivePresets, livePresetFiles } = await import(presetsModule);
  const { presetsCss } = this.getOptions();
  this.addDependency(presetsCss);
  for (const file of livePresetFiles()) {
    this.addDependency(file);
  }
  return inlineLivePresets(source, this.resourcePath);
};
