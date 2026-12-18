import type { Editor } from "@tiptap/core";
import { useEffect, useId, useRef, useState } from "react";
import type { FormEvent } from "react";
import { createPortal } from "react-dom";

import { useOptionalBlockEditorContext } from "../core/context";
import { DEFAULT_BLOCK_EDITOR_LABELS } from "../core/labels";
import type { LinkDetails, LinkFormTarget, LinkInput } from "../core/link";
import type { BlockEditorLabels } from "../core/types";
import { useLinkMenu, useLinkMenuPosition } from "../core/use-link-menu";
import type { BlockEditorIcons } from "../icons/icon-types";
import { DEFAULT_ICONS } from "../icons/icons";
import { Button, Separator } from "../ui";
import { cn } from "../ui/utils";

interface Strings {
  icons: BlockEditorIcons;
  labels: BlockEditorLabels;
}

const useStrings = (): Strings => {
  const context = useOptionalBlockEditorContext();
  return {
    icons: context?.icons ?? DEFAULT_ICONS,
    labels: context?.labels ?? DEFAULT_BLOCK_EDITOR_LABELS,
  };
};

interface LinkPreviewProps {
  editable: boolean;
  link: LinkDetails;
  onCopy: () => Promise<boolean>;
  onEdit: () => void;
  onOpen: () => void;
  onRemove: () => void;
}

const LinkPreview = ({
  editable,
  link,
  onCopy,
  onEdit,
  onOpen,
  onRemove,
}: LinkPreviewProps) => {
  const { icons, labels } = useStrings();
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current !== null) {
        clearTimeout(timer.current);
      }
    },
    []
  );

  const copy = async () => {
    if (!(await onCopy())) {
      return;
    }
    setCopied(true);
    if (timer.current !== null) {
      clearTimeout(timer.current);
    }
    timer.current = setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="block-editor-link-preview flex ec-block-editor-link-preview items-center">
      <span
        className="block-editor-link-preview-url ec-block-editor-link-preview-url truncate"
        title={link.href}
      >
        {link.href}
      </span>
      <Separator />
      <Button
        aria-label={labels.linkOpenLabel}
        onClick={onOpen}
        title={labels.linkOpenLabel}
      >
        {icons.externalLinkIcon}
      </Button>
      <Button
        aria-label={labels.linkCopyLabel}
        onClick={copy}
        title={labels.linkCopyLabel}
      >
        {copied ? icons.checkIcon : icons.copyIcon}
      </Button>
      {editable && (
        <>
          <Button
            aria-label={labels.linkEditLabel}
            onClick={onEdit}
            title={labels.linkEditLabel}
          >
            {icons.editIcon}
          </Button>
          <Button
            aria-label={labels.linkRemoveLabel}
            onClick={onRemove}
            title={labels.linkRemoveLabel}
          >
            {icons.unlinkIcon}
          </Button>
        </>
      )}
      <span aria-live="polite" className="sr-only">
        {copied ? labels.linkCopiedLabel : ""}
      </span>
    </div>
  );
};

interface LinkFormProps {
  forcedTarget: boolean;
  onRemove: () => void;
  onSubmit: (input: LinkInput) => "invalid" | null;
  target: LinkFormTarget;
}

const LinkForm = ({
  forcedTarget,
  onRemove,
  onSubmit,
  target,
}: LinkFormProps) => {
  const { labels } = useStrings();
  const id = useId();
  const urlRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState(target.text);
  const [href, setHref] = useState(target.href);
  const [newTab, setNewTab] = useState(target.newTab);
  const [invalid, setInvalid] = useState(false);

  useEffect(() => {
    urlRef.current?.focus();
  }, []);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setInvalid(onSubmit({ href, newTab, text }) === "invalid");
  };

  return (
    <form
      className="block-editor-link-form flex ec-block-editor-link-form flex-col"
      onSubmit={submit}
    >
      {target.textEditable && (
        <div className="block-editor-link-field flex ec-block-editor-link-field flex-col">
          <label
            className="block-editor-link-label ec-block-editor-link-label"
            htmlFor={`${id}-text`}
          >
            {labels.linkTextLabel}
          </label>
          <input
            className="block-editor-link-input block-editor-link-text ec-block-editor-link-input outline-none"
            id={`${id}-text`}
            onChange={(event) => setText(event.target.value)}
            placeholder={labels.linkTextPlaceholder}
            type="text"
            value={text}
          />
        </div>
      )}
      <div className="block-editor-link-field flex ec-block-editor-link-field flex-col">
        <label
          className="block-editor-link-label ec-block-editor-link-label"
          htmlFor={`${id}-url`}
        >
          {labels.linkUrlLabel}
        </label>
        <input
          aria-describedby={invalid ? `${id}-error` : undefined}
          aria-invalid={invalid || undefined}
          autoComplete="off"
          className="block-editor-link-input ec-block-editor-link-input outline-none"
          id={`${id}-url`}
          inputMode="url"
          onChange={(event) => {
            setHref(event.target.value);
            setInvalid(false);
          }}
          placeholder={labels.linkUrlPlaceholder}
          ref={urlRef}
          spellCheck={false}
          type="text"
          value={href}
        />
        {invalid && (
          <p
            className="block-editor-link-error ec-block-editor-link-error"
            id={`${id}-error`}
            role="alert"
          >
            {labels.linkInvalidUrl}
          </p>
        )}
      </div>
      {!forcedTarget && (
        <label className="block-editor-link-new-tab flex ec-block-editor-link-new-tab cursor-pointer items-center">
          <input
            checked={newTab}
            className="block-editor-link-checkbox ec-block-editor-link-checkbox cursor-pointer"
            onChange={(event) => setNewTab(event.target.checked)}
            type="checkbox"
          />
          {labels.linkNewTabLabel}
        </label>
      )}
      <div className="block-editor-link-actions flex ec-block-editor-link-actions items-center">
        {target.existing && (
          <Button
            className="block-editor-link-remove ec-block-editor-link-remove"
            onClick={onRemove}
          >
            {labels.linkRemove}
          </Button>
        )}
        <button
          className="block-editor-link-save inline-flex ec-block-editor-link-save cursor-pointer items-center justify-center"
          type="submit"
        >
          {labels.linkSave}
        </button>
      </div>
    </form>
  );
};

export interface LinkMenuProps {
  editor: Editor | null;
}

/**
 * Link hover card and link form for the block editor. Hovering a link or
 * putting the caret in one shows its URL with Open, Copy, Edit and Remove.
 * Mod+K, the bubble menu's link button or Edit open the form. `BlockEditor`
 * renders one for its editor.
 */
export const LinkMenu = ({ editor }: LinkMenuProps) => {
  const { labels } = useStrings();
  const { actions, cardHandlers, cardRef, forcedTarget, view } =
    useLinkMenu(editor);
  let range: LinkDetails | LinkFormTarget | null = null;
  if (view.kind === "preview") {
    range = view.link;
  } else if (view.kind === "form") {
    range = view.target;
  }
  const position = useLinkMenuPosition(editor, range);

  if (view.kind === "closed" || typeof document === "undefined") {
    return null;
  }

  const isForm = view.kind === "form";
  let label = labels.linkCardLabel;
  if (isForm) {
    label = view.target.existing ? labels.linkEditTitle : labels.linkAddTitle;
  }

  return createPortal(
    <div
      aria-label={label}
      className={cn(
        "block-editor-link-menu z-50 ec-block-editor-link-menu",
        isForm && "block-editor-link-menu--form ec-block-editor-link-menu-form"
      )}
      data-state={view.kind}
      ref={(node) => {
        cardRef.current = node;
        position.ref(node);
      }}
      role={isForm ? "dialog" : "group"}
      style={position.style}
      {...cardHandlers}
    >
      {isForm ? (
        <LinkForm
          forcedTarget={forcedTarget}
          key={`${view.target.from}:${view.target.to}`}
          onRemove={() => actions.remove(view.target)}
          onSubmit={actions.apply}
          target={view.target}
        />
      ) : (
        <LinkPreview
          editable={Boolean(editor?.isEditable)}
          link={view.link}
          onCopy={() => actions.copy(view.link)}
          onEdit={() => actions.edit(view.link)}
          onOpen={() => actions.open(view.link)}
          onRemove={() => actions.remove(view.link)}
        />
      )}
    </div>,
    document.body
  );
};
