import { useEffect, useId, useRef, useState } from "react";
import type { FormEvent } from "react";
import { createPortal } from "react-dom";

import { useRichTextEditorContext } from "../core/context";
import type { LinkDetails, LinkFormTarget, LinkInput } from "../core/link";
import { useLinkMenu, useLinkMenuPosition } from "../core/use-link-menu";
import { Button as FormButton } from "../primitives/base/button";
import { Input } from "../primitives/base/input";
import { Button, Icon, Separator } from "../ui";
import { cn } from "../ui/utils";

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
  const { icons, labels } = useRichTextEditorContext();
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
    <div className="rte-link-preview flex ec-rte-link-preview items-center">
      <span
        className="rte-link-preview-url ec-rte-link-preview-url truncate"
        title={link.href}
      >
        {link.href}
      </span>
      <Separator />
      <Button
        aria-label={labels.linkCardOpen}
        onClick={onOpen}
        title={labels.linkCardOpen}
      >
        <Icon>{icons.linkOpenIcon}</Icon>
      </Button>
      <Button
        aria-label={labels.linkCardCopy}
        onClick={copy}
        title={labels.linkCardCopy}
      >
        <Icon>{copied ? icons.linkCopiedIcon : icons.linkCopyIcon}</Icon>
      </Button>
      {editable && (
        <>
          <Button
            aria-label={labels.linkCardEdit}
            onClick={onEdit}
            title={labels.linkCardEdit}
          >
            <Icon>{icons.linkEditIcon}</Icon>
          </Button>
          <Button
            aria-label={labels.linkCardRemove}
            onClick={onRemove}
            title={labels.linkCardRemove}
          >
            <Icon>{icons.unlinkControlIcon}</Icon>
          </Button>
        </>
      )}
      <span aria-live="polite" className="sr-only">
        {copied ? labels.linkCardCopied : ""}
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
  const { labels } = useRichTextEditorContext();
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
      className="rte-link-editor flex ec-rte-link-editor flex-col"
      onSubmit={submit}
    >
      {target.textEditable && (
        <div className="rte-link-editor-field flex ec-rte-link-editor-field flex-col">
          <label
            className="rte-link-editor-label ec-rte-link-editor-label"
            htmlFor={`${id}-text`}
          >
            {labels.linkEditorTextLabel}
          </label>
          <Input
            className="rte-link-editor-text ec-rte-link-editor-text"
            id={`${id}-text`}
            onChange={(event) => setText(event.target.value)}
            placeholder={labels.linkEditorTextPlaceholder}
            value={text}
          />
        </div>
      )}
      <div className="rte-link-editor-field flex ec-rte-link-editor-field flex-col">
        <label
          className="rte-link-editor-label ec-rte-link-editor-label"
          htmlFor={`${id}-url`}
        >
          {labels.linkEditorInputLabel}
        </label>
        <Input
          aria-describedby={invalid ? `${id}-error` : undefined}
          aria-invalid={invalid || undefined}
          autoComplete="off"
          className="rte-link-editor-input ec-rte-link-editor-input"
          id={`${id}-url`}
          inputMode="url"
          onChange={(event) => {
            setHref(event.target.value);
            setInvalid(false);
          }}
          placeholder={labels.linkEditorInputPlaceholder}
          ref={urlRef}
          spellCheck={false}
          value={href}
        />
        {invalid && (
          <p
            className="rte-link-editor-error ec-rte-link-editor-error"
            id={`${id}-error`}
            role="alert"
          >
            {labels.linkEditorInvalidUrl}
          </p>
        )}
      </div>
      {!forcedTarget && (
        <label className="rte-link-editor-new-tab flex ec-rte-link-editor-new-tab cursor-pointer items-center">
          <input
            checked={newTab}
            className="rte-link-editor-checkbox ec-rte-link-editor-checkbox cursor-pointer"
            onChange={(event) => setNewTab(event.target.checked)}
            type="checkbox"
          />
          {labels.linkEditorExternalLink}
        </label>
      )}
      <div className="rte-link-editor-actions flex ec-rte-link-editor-actions items-center">
        {target.existing && (
          <FormButton
            className="rte-link-editor-remove ec-rte-link-editor-remove"
            onClick={onRemove}
            size="sm"
            type="button"
            variant="ghost"
          >
            {labels.linkEditorRemove}
          </FormButton>
        )}
        <FormButton
          className="rte-link-editor-save ec-rte-link-editor-save"
          size="sm"
          type="submit"
        >
          {labels.linkEditorSave}
        </FormButton>
      </div>
    </form>
  );
};

/**
 * Link hover card and link form for the toolbar editor. Hovering a link or
 * putting the caret in one shows its URL with Open, Copy, Edit and Remove.
 * Mod+K, the toolbar's link button or Edit open the form. Rendered by
 * `RichTextEditor.Content`.
 */
export const LinkMenu = () => {
  const { editable, editor, labels } = useRichTextEditorContext();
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
    label = view.target.existing
      ? labels.linkEditorEditTitle
      : labels.linkEditorAddTitle;
  }

  return createPortal(
    <div
      aria-label={label}
      className={cn(
        "rte-link-menu z-50 ec-rte-link-menu",
        isForm && "rte-link-menu--form ec-rte-link-menu-form"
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
          editable={editable && Boolean(editor?.isEditable)}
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
