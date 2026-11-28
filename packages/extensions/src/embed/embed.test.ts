import { Editor } from "@tiptap/core";
import { StarterKit } from "@tiptap/starter-kit";
import { afterEach, describe, expect, it } from "vitest";

import { Embed } from ".";

const HeadlessEmbed = Embed.extend({ addNodeView: () => null });

let editor: Editor | null = null;

const create = (content: string) => {
  editor = new Editor({
    content,
    extensions: [StarterKit.configure({ trailingNode: false }), HeadlessEmbed],
  });
  return editor;
};

describe("embed", () => {
  afterEach(() => {
    editor?.destroy();
    editor = null;
  });

  it("parses a media placeholder into an embed node", () => {
    const target = create(
      '<div data-type="media-placeholder" data-node="youtube" data-uri="https://youtu.be/example"></div>'
    );
    expect(target.getJSON().content?.[0]).toMatchObject({
      attrs: { node: "youtube", uri: "https://youtu.be/example" },
      type: "embed",
    });
  });

  it("parses the marker that renderHTML emits", () => {
    const target = create(
      '<div data-type="embed" data-node="image" data-uri="https://example.com/image.png"></div>'
    );
    expect(target.getJSON().content?.[0]).toMatchObject({
      attrs: { node: "image", uri: "https://example.com/image.png" },
      type: "embed",
    });
  });

  it("renders the media kind as data-node and the URL as data-uri", () => {
    const target = create("<p>Before</p>");
    target.commands.setEmbed("audio");
    expect(target.getHTML()).toContain('data-type="embed"');
    expect(target.getHTML()).not.toContain('data-type="media-placeholder"');
    expect(target.getHTML()).toContain('data-node="audio"');
  });

  it("leaves data-uri off until a URL is set", () => {
    const target = create("<p>Before</p>");
    target.commands.setEmbed("youtube");
    expect(target.getHTML()).not.toContain("data-uri=");
  });
});
