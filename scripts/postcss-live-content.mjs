import { resolve } from "node:path";

const contentImport = /^(["'])@editorcn\/content\/presets\/([\w-]+\.css)\1$/;

const liveContent = ({ dir }) => ({
  Once(root) {
    root.walkAtRules("import", (rule) => {
      const match = contentImport.exec(rule.params.trim());
      if (match) {
        rule.params = JSON.stringify(resolve(dir, match[2]));
      }
    });
  },
  postcssPlugin: "editorcn-live-content",
});
liveContent.postcss = true;

export default liveContent;
