import { Editor } from "@tiptap/core";
import { StarterKit } from "@tiptap/starter-kit";
import { afterEach, describe, expect, it } from "vitest";

import { Video } from ".";

const HeadlessVideo = Video.extend({ addNodeView: () => null });

let editor: Editor | null = null;

const create = (content: string) => {
  editor = new Editor({
    content,
    extensions: [StarterKit.configure({ trailingNode: false }), HeadlessVideo],
  });
  return editor;
};

describe("video", () => {
  afterEach(() => {
    editor?.destroy();
    editor = null;
  });

  it("parses a video block into attributes", () => {
    const target = create(
      '<div data-type="video" data-src="https://example.com/video.mp4" data-controls="true" data-loop="true" data-preload="none"></div>'
    );
    expect(target.getJSON().content?.[0]).toMatchObject({
      attrs: {
        controls: true,
        loop: true,
        preload: "none",
        src: "https://example.com/video.mp4",
      },
      type: "video",
    });
  });

  it("keeps controls enabled when the HTML omits data-controls", () => {
    const target = create(
      '<div data-type="video" data-src="https://example.com/video.mp4"></div>'
    );
    expect(target.getJSON().content?.[0]).toMatchObject({
      attrs: { controls: true, src: "https://example.com/video.mp4" },
      type: "video",
    });
  });

  it("defaults playback settings when only a source is given", () => {
    const target = create("<p>Before</p>");
    target.commands.setVideo("https://example.com/video.mp4");
    expect(target.getJSON().content?.[0]).toMatchObject({
      attrs: {
        autoplay: false,
        controls: true,
        loop: false,
        muted: false,
        playsinline: false,
        poster: null,
        preload: "metadata",
        src: "https://example.com/video.mp4",
      },
      type: "video",
    });
  });

  it("renders the source and data type", () => {
    const target = create("<p>Before</p>");
    target.commands.setVideo("https://example.com/video.mp4");
    expect(target.getHTML()).toContain('data-type="video"');
    expect(target.getHTML()).toContain(
      'data-src="https://example.com/video.mp4"'
    );
  });
});
