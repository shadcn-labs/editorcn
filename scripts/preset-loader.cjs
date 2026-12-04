const { resolve } = require("node:path");
const { pathToFileURL } = require("node:url");

const presetsModule = pathToFileURL(resolve(__dirname, "presets.ts")).href;

module.exports = async function presetLoader(source) {
  const { defaultPreset, inlinePresetClasses, loadPreset, presetFiles } =
    await import(presetsModule);
  for (const file of presetFiles(defaultPreset)) {
    this.addDependency(file);
  }
  return inlinePresetClasses(
    source,
    this.resourcePath,
    loadPreset(defaultPreset)
  );
};
