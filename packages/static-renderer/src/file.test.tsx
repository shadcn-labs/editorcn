import { StarterKit } from "@tiptap/starter-kit";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { File, FileStatic } from "../../extensions/src/file";
import type { FileAttributes } from "../../extensions/src/file";
import { sanitizeHtml } from "./sanitize";
import { StaticRenderer } from "./static-renderer";

const getUrl = ({ id }: FileAttributes) =>
  id?.startsWith("data:") ? id : `/api/files/${id}`;

const extensions = [StarterKit, File.configure({ getUrl })];

const documentOf = (...files: Partial<FileAttributes>[]) => ({
  content: files.map((attrs) => ({ attrs, type: "file" })),
  type: "doc",
});

describe("file static rendering", () => {
  it("renders media and download cards from JSON content", () => {
    const html = renderToStaticMarkup(
      <StaticRenderer
        content={documentOf(
          { id: "a", mime: "image/png", name: "a.png", width: 320 },
          { align: "right", id: "b", mime: "video/mp4", name: "b.mp4" },
          { id: "c", mime: "application/pdf", name: "c.pdf", size: 2048 },
          { id: "d", mime: "image/png", name: "d.png", preview: false },
          { id: null }
        )}
        extensions={extensions}
      />
    );
    expect(html).toContain('<img alt="a.png" src="/api/files/a"/>');
    expect(html).toContain("width:320px");
    expect(html).toMatch(
      /data-align="right"[^>]*><video[^>]*src="\/api\/files\/b"/
    );
    expect(html).toContain(
      '<a download="c.pdf" href="/api/files/c">c.pdf</a><span>application/pdf · 2.0 KB</span>'
    );
    expect(html).toContain('<a download="d.png" href="/api/files/d">');
    expect(html).toContain('data-type="file"></div>');
  });

  it("drops unsafe URLs", () => {
    const content = documentOf({ id: "data:text/html,x", name: "x" });
    const html = renderToStaticMarkup(
      <StaticRenderer content={content} extensions={extensions} />
    );
    expect(html).not.toContain("href=");
  });

  it("keeps the card and metadata when sanitizing HTML", () => {
    const clean = sanitizeHtml(
      '<div data-id="c" data-mime="application/pdf" data-name="c.pdf" data-size="2048" data-type="file"><a download="c.pdf" href="/api/files/c" onclick="x()">c.pdf</a><span>2.0 KB</span></div>'
    );
    expect(clean).toBe(
      '<div data-id="c" data-mime="application/pdf" data-name="c.pdf" data-size="2048" data-type="file"><a download="c.pdf" href="/api/files/c">c.pdf</a><span>2.0 KB</span></div>'
    );
  });

  it("maps to FileStatic for in-place previews", () => {
    const html = renderToStaticMarkup(
      <StaticRenderer
        content={documentOf({
          id: "c",
          mime: "application/pdf",
          name: "c.pdf",
        })}
        extensions={extensions}
        options={{
          nodeMapping: {
            file: ({ node }) => <FileStatic getUrl={getUrl} node={node} />,
          },
        }}
      />
    );
    expect(html).toContain("width:100%");
    expect(html).toContain("c.pdf");
    expect(html).not.toContain("<a ");
  });
});
