import type { ViewMutationRecord } from "@tiptap/pm/view";
import { beforeEach, describe, expect, it } from "vitest";

import { ignoreWrapperMutation } from "./node-view";

const CONTENT = '<div data-node-view-content-react=""><p>Text</p></div>';

const query = (selector: string) => {
  const element = document.querySelector(selector);
  if (!element) {
    throw new Error(`Missing ${selector}`);
  }
  return element;
};

const ignored = (type: ViewMutationRecord["type"], target: Node) =>
  ignoreWrapperMutation({ mutation: { target, type } as ViewMutationRecord });

describe(ignoreWrapperMutation, () => {
  beforeEach(() => {
    document.body.innerHTML = `<div class="react-renderer"><div class="box"><button>Copy</button><pre>${CONTENT}</pre></div></div>`;
  });

  it("ignores React mounting the wrapper around the content", () => {
    expect(ignored("childList", query(".react-renderer"))).toBeTruthy();
    expect(ignored("childList", query(".box"))).toBeTruthy();
    expect(ignored("childList", query("pre"))).toBeTruthy();
  });

  it("ignores changes in the block's own controls", () => {
    expect(
      ignored("characterData", query("button").firstChild as Node)
    ).toBeTruthy();
  });

  it("reads edits inside the content", () => {
    expect(ignored("childList", query("p"))).toBeFalsy();
    expect(ignored("characterData", query("p").firstChild as Node)).toBeFalsy();
  });

  it("reads the content being split, as Android does on Enter", () => {
    query("pre").insertAdjacentHTML("beforeend", CONTENT);
    expect(ignored("childList", query("pre"))).toBeFalsy();
  });

  it("ignores the wrapper of a block nested in another block's content", () => {
    query("p").outerHTML =
      '<div class="react-renderer nested"><span>Label</span></div>';
    expect(ignored("childList", query(".nested"))).toBeTruthy();
  });

  it("never ignores selection changes", () => {
    expect(ignored("selection", query(".box"))).toBeFalsy();
  });
});
