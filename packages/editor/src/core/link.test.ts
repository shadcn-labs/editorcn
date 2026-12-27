import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { Editor } from "@tiptap/core";
import { StarterKit } from "@tiptap/starter-kit";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Link } from "../extensions/link";
import {
  applyLink,
  getCaretLink,
  getLinkFormTarget,
  hasForcedLinkTarget,
  normalizeLinkHref,
  onLinkFormRequest,
  openLinkHref,
  removeLink,
  requestLinkForm,
} from "./link";

const packagesDir = resolve(import.meta.dirname, "../../..");

const editors: Editor[] = [];

const createEditor = (content: string) => {
  const editor = new Editor({
    content,
    extensions: [StarterKit.configure({ link: false }), Link],
  });
  editors.push(editor);
  return editor;
};

const findText = (editor: Editor, text: string) => {
  let found = -1;
  editor.state.doc.descendants((node, pos) => {
    if (found === -1 && node.isText) {
      const index = node.text?.indexOf(text) ?? -1;
      if (index !== -1) {
        found = pos + index;
      }
    }
  });
  if (found === -1) {
    throw new Error(`"${text}" not found`);
  }
  return found;
};

const destroyEditors = () => {
  for (const editor of editors.splice(0)) {
    editor.destroy();
  }
};

// Built at runtime so the test can name the scheme it rejects.
const SCRIPT_SCHEME = ["java", "script"].join("");

describe(normalizeLinkHref, () => {
  it.each([
    ["example.com", "https://example.com"],
    ["  example.com/docs?q=1  ", "https://example.com/docs?q=1"],
    ["sub.example.co.uk", "https://sub.example.co.uk"],
    ["localhost:3000", "https://localhost:3000"],
    ["127.0.0.1:8080/path", "https://127.0.0.1:8080/path"],
    ["http://example.com", "http://example.com"],
    ["https://example.com", "https://example.com"],
    ["mailto:hi@example.com", "mailto:hi@example.com"],
    ["tel:+15551234567", "tel:+15551234567"],
    ["hi@example.com", "mailto:hi@example.com"],
    ["/docs/link", "/docs/link"],
    ["#section", "#section"],
    ["?tab=2", "?tab=2"],
    ["./page", "./page"],
    ["../page", "../page"],
  ])("keeps or completes %j", (input, expected) => {
    expect(normalizeLinkHref(input)).toBe(expected);
  });

  it.each([
    "",
    "   ",
    "not a url",
    "hello",
    `${SCRIPT_SCHEME}:alert(1)`,
    `${SCRIPT_SCHEME.toUpperCase()}:alert(1)`,
    "data:text/html,hi",
    "vbscript:msgbox",
    "file:///etc/passwd",
    "mailto:",
    "https://",
  ])("rejects %j", (input) => {
    expect(normalizeLinkHref(input)).toBeNull();
  });
});

describe(openLinkHref, () => {
  it.each([
    ["https://example.com", 1],
    ["/docs", 1],
    ["mailto:me@example.com", 1],
    [`${SCRIPT_SCHEME}:alert(1)`, 0],
    [`java\nscript:alert(1)`, 0],
    ["data:text/html,hi", 0],
  ])("opens %j %i times", (href, times) => {
    const open = vi.spyOn(window, "open").mockReturnValue(null);
    openLinkHref(href);
    expect(open).toHaveBeenCalledTimes(times);
    open.mockRestore();
  });
});

describe("link commands", () => {
  afterEach(destroyEditors);

  it("does not force a target, so the new tab toggle is meaningful", () => {
    const editor = createEditor("<p>Hello</p>");
    expect(hasForcedLinkTarget(editor)).toBeFalsy();
  });

  it("links the selected text without opening a new tab by default", () => {
    const editor = createEditor("<p>Read the docs today</p>");
    const from = findText(editor, "docs");
    editor.commands.setTextSelection({ from, to: from + 4 });

    const target = getLinkFormTarget(editor);
    expect(target).toMatchObject({ existing: false, text: "docs" });
    if (!target) {
      return;
    }

    expect(
      applyLink(editor, target, {
        href: "https://example.com",
        newTab: false,
        text: "docs",
      })
    ).toBeTruthy();
    expect(editor.getHTML()).toBe(
      '<p>Read the <a href="https://example.com">docs</a> today</p>'
    );
  });

  it("inserts the text as a new link when nothing is selected", () => {
    const editor = createEditor("<p>See .</p>");
    editor.commands.setTextSelection(findText(editor, "."));

    const target = getLinkFormTarget(editor);
    expect(target).toMatchObject({ existing: false, text: "" });
    if (!target) {
      return;
    }

    applyLink(editor, target, {
      href: "https://example.com",
      newTab: true,
      text: "the site",
    });
    expect(editor.getHTML()).toBe(
      '<p>See <a target="_blank" rel="noopener noreferrer" href="https://example.com">the site</a>.</p>'
    );
  });

  it("edits the text, address and target of an existing link", () => {
    const editor = createEditor(
      '<p>Go <a href="https://old.example.com">there</a> now</p>'
    );
    editor.commands.setTextSelection(findText(editor, "there") + 2);

    const caret = getCaretLink(editor);
    expect(caret).toMatchObject({
      href: "https://old.example.com",
      newTab: false,
    });

    const target = getLinkFormTarget(editor);
    expect(target).toMatchObject({ existing: true, text: "there" });
    if (!target) {
      return;
    }

    applyLink(editor, target, {
      href: "https://new.example.com",
      newTab: true,
      text: "over here",
    });
    expect(editor.getHTML()).toBe(
      '<p>Go <a target="_blank" rel="noopener noreferrer" href="https://new.example.com">over here</a> now</p>'
    );
  });

  it("refuses an address the link extension does not allow", () => {
    const editor = createEditor("<p>Click</p>");
    editor.commands.selectAll();
    const target = getLinkFormTarget(editor);
    if (!target) {
      throw new Error("expected a target");
    }
    expect(
      applyLink(editor, target, {
        href: `${SCRIPT_SCHEME}:alert(1)`,
        newTab: false,
        text: "Click",
      })
    ).toBeFalsy();
    expect(editor.getHTML()).toBe("<p>Click</p>");
  });

  it("removes a link and keeps its text", () => {
    const editor = createEditor(
      '<p>Go <a href="https://example.com">there</a> now</p>'
    );
    editor.commands.setTextSelection(findText(editor, "there") + 1);
    const caret = getCaretLink(editor);
    if (!caret) {
      throw new Error("expected a link at the caret");
    }

    expect(removeLink(editor, caret)).toBeTruthy();
    expect(editor.getHTML()).toBe("<p>Go there now</p>");
  });
});

describe("fixed link target", () => {
  afterEach(destroyEditors);

  it("keeps the configured target and rel when saving a link", () => {
    const editor = new Editor({
      content: "<p>Hello</p>",
      extensions: [StarterKit],
    });
    editors.push(editor);
    editor.commands.selectAll();
    const target = getLinkFormTarget(editor);
    applyLink(editor, target, { ...target, href: "https://example.com" });

    expect(hasForcedLinkTarget(editor)).toBeTruthy();
    expect(editor.getHTML()).toContain('target="_blank"');
    expect(editor.getHTML()).toContain('rel="noopener noreferrer nofollow"');
  });
});

describe("link form requests", () => {
  afterEach(destroyEditors);

  it("only reach the editor they were made for", () => {
    const first = createEditor("<p>One</p>");
    const second = createEditor("<p>Two</p>");
    const calls: string[] = [];

    const stopFirst = onLinkFormRequest(first, () => calls.push("first"));
    const stopSecond = onLinkFormRequest(second, () => calls.push("second"));

    requestLinkForm(second);
    expect(calls).toStrictEqual(["second"]);

    stopSecond();
    requestLinkForm(second);
    expect(calls).toStrictEqual(["second"]);

    stopFirst();
  });
});

describe("shared link logic", () => {
  it.each(["core/link.ts", "core/use-link-menu.ts"])(
    "%s is the same in editor and block-editor",
    (file) => {
      const read = (pkg: string) =>
        readFileSync(resolve(packagesDir, pkg, "src", file), "utf-8");
      expect(read("block-editor")).toBe(read("editor"));
    }
  );
});
