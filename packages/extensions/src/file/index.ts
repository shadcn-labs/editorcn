import { Node, mergeAttributes } from "@tiptap/core";
import type { Range } from "@tiptap/core";
import { FileHandler } from "@tiptap/extension-file-handler";
import { ReactNodeViewRenderer } from "@tiptap/react";

import { parseFileMarkdown, parseWidth, renderFileMarkdown } from "./markdown";
import type {
  FileAttributes,
  FileOptions,
  FileStorage,
  UploadFile,
} from "./types";
import {
  getFileLayout,
  isMediaKind,
  renderFileContent,
  safeFileUrl,
  validateFile,
} from "./utils";
import { FileView } from "./view";

export { FilePreview } from "./preview";
export { FileStatic } from "./static";
export { fileSlashCommandItem } from "./slash-command-item";
export type {
  FileAlign,
  FileAttributes,
  FileOptions,
  FileStorage,
  UploadFile,
} from "./types";

const noUrl = (): string | undefined => undefined;

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    file: {
      setFile: (
        value: Partial<FileAttributes> & { id: string | null }
      ) => ReturnType;
      insertFile: (value: UploadFile, position?: number | Range) => ReturnType;
    };
  }
}

export const File = Node.create<FileOptions>({
  addAttributes() {
    return {
      align: {
        default: "left",
        parseHTML: (element) => element.dataset.align || "left",
        renderHTML: ({ align }) =>
          align && align !== "left" ? { "data-align": align } : {},
      },
      id: {
        default: null,
        isRequired: true,
        parseHTML: (element) => element.dataset.id,
        renderHTML: ({ id }) => ({
          "data-id": id,
        }),
      },
      mime: {
        default: null,
        isRequired: false,
        parseHTML: (element) => element.dataset.mime,
        renderHTML: ({ mime }) => ({
          "data-mime": mime,
        }),
      },
      name: {
        default: null,
        isRequired: false,
        parseHTML: (element) => element.dataset.name,
        renderHTML: ({ name }) => ({
          "data-name": name,
        }),
      },
      preview: {
        default: true,
        parseHTML: (element) => element.dataset.preview !== "false",
        renderHTML: ({ preview }) =>
          preview === false ? { "data-preview": "false" } : {},
      },
      size: {
        default: null,
        isRequired: false,
        parseHTML: (element) => {
          const value = element.dataset.size;

          return value ? Number(value) : null;
        },
        renderHTML: ({ size }) => ({
          "data-size": size,
        }),
      },
      uuid: { default: null, rendered: false },
      width: {
        default: null,
        parseHTML: (element) => parseWidth(element.dataset.width),
        renderHTML: ({ width }) =>
          width ? { "data-width": String(width) } : {},
      },
    };
  },
  addCommands() {
    return {
      insertFile:
        (value, position) =>
        ({ commands, dispatch }) => {
          const error = validateFile(value, {
            accept: this.options.accept,
            maxFileSize: this.options.maxFileSize,
            minFileSize: this.options.minFileSize,
          });

          if (error) {
            if (dispatch) {
              this.options.onError(value, error);
            }

            return false;
          }

          if (!dispatch) {
            return true;
          }

          const uuid = crypto.randomUUID();

          this.storage.queue.set(uuid, value);

          const fileNode = {
            attrs: {
              id: null,
              mime: value.type,
              name: value.name,
              size: value.size,
              uuid,
            },
            type: this.name,
          };

          return position === undefined
            ? commands.insertContent(fileNode)
            : commands.insertContentAt(position, fileNode);
        },
      setFile:
        (value) =>
        ({ commands }) =>
          commands.insertContent({
            attrs: value,
            type: this.name,
          }),
    };
  },
  addExtensions() {
    return [
      FileHandler.configure({
        consumePasteEvent: false,
        onDrop: (editor, files, position) => {
          let insertAt = position;

          for (const file of files) {
            editor.chain().focus().insertFile(file, insertAt).run();
            insertAt = editor.state.selection.to;
          }
        },
        onPaste: (editor, files, html) => {
          // Preserve rich HTML pastes; only consume clipboard files.
          if (html) {
            return;
          }

          let insertAt = editor.state.selection.to;

          for (const file of files) {
            editor.chain().focus().insertFile(file, insertAt).run();
            insertAt = editor.state.selection.to;
          }
        },
      }),
    ];
  },
  addNodeView() {
    return ReactNodeViewRenderer(FileView);
  },
  addOptions() {
    return {
      HTMLAttributes: {},
      accept: [],
      getUrl: noUrl,
      maxFileSize: Infinity,
      minFileSize: 0,
      onError: (file, error) => console.error(file, error),
      onSubmit: () =>
        Promise.reject(new Error("Configure onSubmit to upload files")),
    };
  },
  addStorage(): FileStorage {
    return { queue: new Map<string, UploadFile>() };
  },
  atom: true,
  group: "block",
  markdownTokenizer: {
    level: "block",
    name: "file",
    start: (src: string) => src.indexOf('<div data-type="file"'),
    tokenize: (src: string) => {
      const match = parseFileMarkdown(src);
      return match ? { ...match, type: "file" } : undefined;
    },
  },
  name: "file",
  parseHTML() {
    return [
      {
        tag: 'div[data-type="file"]',
      },
    ];
  },
  parseMarkdown: (token, helpers) =>
    helpers.createNode("file", token.attrs as Record<string, unknown>),
  renderHTML({ HTMLAttributes, node }) {
    const attrs = node.attrs as FileAttributes;
    const url = safeFileUrl(this.options.getUrl(attrs));
    const { kind, width } = getFileLayout(attrs, url);
    const size = typeof width === "number" ? `${width}px` : width;
    return [
      "div",
      mergeAttributes(this.options.HTMLAttributes, HTMLAttributes, {
        "data-type": "file",
        style: size && isMediaKind(kind) ? `width: ${size}` : undefined,
      }),
      ...renderFileContent(attrs, url),
    ];
  },
  renderMarkdown: (node) =>
    renderFileMarkdown(node.attrs as Partial<FileAttributes>),
});
