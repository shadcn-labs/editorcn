import { Node, mergeAttributes } from "@tiptap/core";
import type { Range } from "@tiptap/core";
import { Plugin } from "@tiptap/pm/state";
import { ReactNodeViewRenderer } from "@tiptap/react";

import type {
  FileAttributes,
  FileOptions,
  FileStorage,
  UploadFile,
} from "./types";
import { validateFile } from "./utils";
import { FileView } from "./view";

export { FilePreview } from "./preview";
export { fileSlashCommandItem } from "./slash-command-item";
export type {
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
  addProseMirrorPlugins() {
    return [
      new Plugin({
        props: {
          handleDrop: (view, event) => {
            const dragEvent = event as DragEvent;
            const { target } = dragEvent;
            const files = [...(dragEvent.dataTransfer?.files ?? [])];

            if (files.length === 0) {
              return false;
            }

            // An empty file block has its own dropzone; let it handle the drop.
            if (target instanceof HTMLElement) {
              const fileBlock = target.closest('[data-type="file"]');
              const id =
                fileBlock instanceof HTMLElement
                  ? fileBlock.dataset.id
                  : undefined;

              if (fileBlock && !id) {
                return false;
              }
            }

            let position = view.posAtCoords({
              left: dragEvent.clientX,
              top: dragEvent.clientY,
            })?.pos;

            for (const file of files) {
              this.editor.chain().focus().insertFile(file, position).run();
              ({ from: position } = this.editor.state.selection);
            }

            return true;
          },
          handlePaste: (_view, event) => {
            const clipboardEvent = event as ClipboardEvent;
            const files = [...(clipboardEvent.clipboardData?.files ?? [])];

            if (files.length === 0) {
              return false;
            }

            // Preserve rich HTML pastes; only consume clipboard files.
            if (clipboardEvent.clipboardData?.getData("text/html")) {
              return false;
            }

            for (const file of files) {
              this.editor.chain().focus().insertFile(file).run();
            }

            return true;
          },
        },
      }),
    ];
  },
  addStorage(): FileStorage {
    return { queue: new Map<string, UploadFile>() };
  },
  atom: true,
  group: "block",
  name: "file",
  parseHTML() {
    return [
      {
        tag: 'div[data-type="file"]',
      },
    ];
  },
  renderHTML({ HTMLAttributes }) {
    return [
      "div",
      mergeAttributes(this.options.HTMLAttributes, HTMLAttributes, {
        "data-type": "file",
      }),
    ];
  },
});
