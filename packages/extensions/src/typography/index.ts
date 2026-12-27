import { Extension, textInputRule } from "@tiptap/core";
import type { InputRule } from "@tiptap/core";

export interface TypographyOptions {
  /** `"` and `'` become “ ” and ‘ ’, and apostrophes become ’. */
  quotes: boolean;
  /** `--` becomes —. */
  emDash: boolean;
  /** `...` becomes …. */
  ellipsis: boolean;
  /** `->` becomes →. */
  rightArrow: boolean;
  /** `<-` becomes ←. */
  leftArrow: boolean;
  /** `=>` becomes ⇒. */
  doubleRightArrow: boolean;
  /** `(c)` becomes ©. */
  copyright: boolean;
  /** `(r)` becomes ®. */
  registeredTrademark: boolean;
  /** `(tm)` becomes ™. */
  trademark: boolean;
  /** `1/2`, `1/4` and `3/4` followed by a space become ½, ¼ and ¾. */
  fractions: boolean;
  /** `!=` becomes ≠. */
  notEqual: boolean;
  /** `<=` becomes ≤. */
  lessThanOrEqual: boolean;
  /** `>=` becomes ≥. */
  greaterThanOrEqual: boolean;
}

export type TypographyRule = keyof TypographyOptions;

// A quote opens at the start of a block or after a space, bracket or another
// opening quote, and closes everywhere else.
const OPENS_AFTER = String.raw`(?:^|[\s{[(<'"\u2018\u201C])`;

const quoteRules = () => [
  textInputRule({ find: new RegExp(`${OPENS_AFTER}(")$`), replace: "\u201C" }),
  textInputRule({ find: /"$/, replace: "\u201D" }),
  textInputRule({ find: new RegExp(`${OPENS_AFTER}(')$`), replace: "\u2018" }),
  textInputRule({ find: /'$/, replace: "\u2019" }),
];

const RULES: Record<TypographyRule, () => InputRule[]> = {
  copyright: () => [textInputRule({ find: /\(c\)$/i, replace: "\u00A9" })],
  doubleRightArrow: () => [textInputRule({ find: /[=]>$/, replace: "\u21D2" })],
  ellipsis: () => [textInputRule({ find: /\.\.\.$/, replace: "\u2026" })],
  emDash: () => [textInputRule({ find: /--$/, replace: "\u2014" })],
  fractions: () => [
    textInputRule({ find: /(?:^|\s)(1\/2)\s$/, replace: "\u00BD" }),
    textInputRule({ find: /(?:^|\s)(1\/4)\s$/, replace: "\u00BC" }),
    textInputRule({ find: /(?:^|\s)(3\/4)\s$/, replace: "\u00BE" }),
  ],
  greaterThanOrEqual: () => [textInputRule({ find: />=$/, replace: "\u2265" })],
  leftArrow: () => [textInputRule({ find: /<-$/, replace: "\u2190" })],
  lessThanOrEqual: () => [textInputRule({ find: /<=$/, replace: "\u2264" })],
  notEqual: () => [textInputRule({ find: /!=$/, replace: "\u2260" })],
  quotes: quoteRules,
  registeredTrademark: () => [
    textInputRule({ find: /\(r\)$/i, replace: "\u00AE" }),
  ],
  rightArrow: () => [textInputRule({ find: /->$/, replace: "\u2192" })],
  trademark: () => [textInputRule({ find: /\(tm\)$/i, replace: "\u2122" })],
};

export const TYPOGRAPHY_RULES = Object.keys(RULES) as TypographyRule[];

/**
 * Replaces plain ASCII with typographic characters as you type. Input rules
 * never run inside code blocks or inline code, and Backspace straight after a
 * replacement brings the typed characters back.
 */
export const Typography = Extension.create<TypographyOptions>({
  addInputRules() {
    return TYPOGRAPHY_RULES.filter((rule) => this.options[rule]).flatMap(
      (rule) => RULES[rule]()
    );
  },

  addOptions() {
    return {
      copyright: true,
      doubleRightArrow: true,
      ellipsis: true,
      emDash: true,
      fractions: true,
      greaterThanOrEqual: true,
      leftArrow: true,
      lessThanOrEqual: true,
      notEqual: true,
      quotes: true,
      registeredTrademark: true,
      rightArrow: true,
      trademark: true,
    };
  },

  name: "typography",
});
