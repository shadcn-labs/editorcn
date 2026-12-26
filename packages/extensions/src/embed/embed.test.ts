import { Editor } from "@tiptap/core";
import { MarkdownManager } from "@tiptap/markdown";
import { StarterKit } from "@tiptap/starter-kit";
import { afterEach, describe, expect, it } from "vitest";

import { Embed, detectEmbedKind, getYouTubeId, parseEmbedUrl } from ".";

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

  it("round-trips width and alignment", () => {
    const target = create(
      '<div data-type="embed" data-node="video" data-uri="https://example.com/a.mp4" data-width="320" data-align="left"></div>'
    );
    expect(target.getJSON().content?.[0]?.attrs).toMatchObject({
      align: "left",
      width: 320,
    });
    expect(target.getHTML()).toContain('data-width="320"');
    expect(target.getHTML()).toContain('data-align="left"');
  });

  it("leaves default width and alignment out of the HTML", () => {
    const target = create("<p>Before</p>");
    target.commands.setEmbed("image");
    expect(target.getHTML()).not.toContain("data-width");
    expect(target.getHTML()).not.toContain("data-align");
  });
});

describe("embed urls", () => {
  it("reads YouTube ids from watch, short, embed and share links", () => {
    for (const url of [
      "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      "https://www.youtube.com/watch?feature=share&v=dQw4w9WgXcQ",
      "https://youtu.be/dQw4w9WgXcQ?t=10",
      "https://www.youtube.com/embed/dQw4w9WgXcQ",
      "https://www.youtube.com/shorts/dQw4w9WgXcQ",
    ]) {
      expect(getYouTubeId(url)).toBe("dQw4w9WgXcQ");
    }
    expect(getYouTubeId("https://example.com/watch")).toBeNull();
  });

  it("accepts only http and https links", () => {
    expect(parseEmbedUrl(" https://example.com/a.png ")).toBe(
      "https://example.com/a.png"
    );
    expect(parseEmbedUrl("ftp://example.com/a.png")).toBeNull();
    expect(parseEmbedUrl("not a url")).toBeNull();
  });

  it("detects the media kind from the link", () => {
    expect(detectEmbedKind("https://youtu.be/dQw4w9WgXcQ")).toBe("youtube");
    expect(detectEmbedKind("https://example.com/a.MP3")).toBe("audio");
    expect(detectEmbedKind("https://example.com/a.webp?x=1")).toBe("image");
    expect(detectEmbedKind("https://example.com/a.webm")).toBe("video");
    expect(detectEmbedKind("https://example.com/page")).toBeNull();
  });
});

describe("embed markdown", () => {
  const manager = new MarkdownManager({ extensions: [StarterKit, Embed] });

  it("round-trips kind, link, width and alignment", () => {
    const embed = {
      attrs: {
        align: "left",
        node: "video",
        uri: 'https://example.com/a.mp4?x=1&y="2"',
        width: 320,
      },
      type: "embed",
    };
    const markdown = manager.serialize({
      content: [
        { content: [{ text: "Intro", type: "text" }], type: "paragraph" },
        embed,
      ],
      type: "doc",
    });
    const parsed = manager.parse(markdown);
    expect(parsed.content?.[1]).toMatchObject(embed);
  });

  it("keeps an empty placeholder", () => {
    const embed = { attrs: { node: "youtube", uri: null }, type: "embed" };
    const parsed = manager.parse(
      manager.serialize({ content: [embed], type: "doc" })
    );
    expect(parsed.content?.[0]).toMatchObject({
      attrs: { node: "youtube" },
      type: "embed",
    });
    expect(parsed.content?.[0]?.attrs?.uri ?? null).toBeNull();
  });
});

describe("embed html output", () => {
  it("renders the media inside the embed div", () => {
    const target = create(
      [
        '<div data-type="embed" data-node="youtube" data-uri="https://youtu.be/dQw4w9WgXcQ" data-width="420" data-align="left"></div>',
        '<div data-type="embed" data-node="image" data-uri="https://example.com/a.png"></div>',
        '<div data-type="embed" data-node="video" data-uri="https://example.com/a.mp4"></div>',
        '<div data-type="embed" data-node="audio" data-uri="https://example.com/a.mp3"></div>',
      ].join("")
    );
    const html = target.getHTML();
    expect(html).toContain(
      'src="https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ"'
    );
    expect(html).toContain('style="width: 420px;"');
    expect(html).toContain('<img alt="" src="https://example.com/a.png">');
    expect(html).toMatch(
      /<video controls="" preload="metadata" src="https:\/\/example.com\/a.mp4">/
    );
    expect(html).toMatch(
      /<audio controls="" preload="metadata" src="https:\/\/example.com\/a.mp3">/
    );
    expect(create(html).getJSON().content).toHaveLength(4);
  });

  it("writes no media for placeholders or unsafe links", () => {
    const target = create(
      '<div data-type="embed" data-node="image"></div><div data-type="embed" data-node="image" data-uri="ftp://example.com/a.png"></div>'
    );
    expect(target.getHTML()).not.toMatch(/<img/);
  });
});
