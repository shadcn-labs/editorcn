export interface RichTextEditorLabels {
  boldControlLabel: string;
  italicControlLabel: string;
  underlineControlLabel: string;
  strikeControlLabel: string;
  clearFormattingControlLabel: string;
  codeControlLabel: string;
  codeBlockControlLabel: string;
  h1ControlLabel: string;
  h2ControlLabel: string;
  h3ControlLabel: string;
  h4ControlLabel: string;
  h5ControlLabel: string;
  h6ControlLabel: string;
  bulletListControlLabel: string;
  orderedListControlLabel: string;
  blockquoteControlLabel: string;
  hrControlLabel: string;
  linkControlLabel: string;
  unlinkControlLabel: string;
  undoControlLabel: string;
  redoControlLabel: string;
  alignLeftControlLabel: string;
  alignCenterControlLabel: string;
  alignRightControlLabel: string;
  alignJustifyControlLabel: string;
  highlightControlLabel: string;
  subscriptControlLabel: string;
  superscriptControlLabel: string;
  tasksControlLabel: string;
  tasksSinkLabel: string;
  tasksLiftLabel: string;
  sourceCodeControlLabel: string;
  // link editor
  linkEditorInputLabel: string;
  linkEditorInputPlaceholder: string;
  linkEditorExternalLink: string;
  linkEditorInternalLink: string;
  linkEditorSave: string;
  linkEditorAddTitle: string;
  linkEditorEditTitle: string;
  linkEditorTextLabel: string;
  linkEditorTextPlaceholder: string;
  linkEditorInvalidUrl: string;
  linkEditorRemove: string;
  // link hover card
  linkCardLabel: string;
  linkCardOpen: string;
  linkCardCopy: string;
  linkCardCopied: string;
  linkCardEdit: string;
  linkCardRemove: string;
}

export const DEFAULT_LABELS: RichTextEditorLabels = {
  alignCenterControlLabel: "Align center",
  alignJustifyControlLabel: "Align justify",
  alignLeftControlLabel: "Align left",
  alignRightControlLabel: "Align right",
  blockquoteControlLabel: "Blockquote",
  boldControlLabel: "Bold",
  bulletListControlLabel: "Bullet list",
  clearFormattingControlLabel: "Clear formatting",
  codeBlockControlLabel: "Code block",
  codeControlLabel: "Code",
  h1ControlLabel: "Heading 1",
  h2ControlLabel: "Heading 2",
  h3ControlLabel: "Heading 3",
  h4ControlLabel: "Heading 4",
  h5ControlLabel: "Heading 5",
  h6ControlLabel: "Heading 6",
  highlightControlLabel: "Highlight",
  hrControlLabel: "Horizontal rule",
  italicControlLabel: "Italic",
  linkCardCopied: "Link copied",
  linkCardCopy: "Copy link",
  linkCardEdit: "Edit link",
  linkCardLabel: "Link",
  linkCardOpen: "Open link",
  linkCardRemove: "Remove link",
  linkControlLabel: "Link",
  linkEditorAddTitle: "Add link",
  linkEditorEditTitle: "Edit link",
  linkEditorExternalLink: "Open in new tab",
  linkEditorInputLabel: "URL",
  linkEditorInputPlaceholder: "example.com or /page",
  linkEditorInternalLink: "Open in same tab",
  linkEditorInvalidUrl: "Enter a valid URL, email, or path",
  linkEditorRemove: "Remove",
  linkEditorSave: "Save",
  linkEditorTextLabel: "Text",
  linkEditorTextPlaceholder: "Link text",
  orderedListControlLabel: "Ordered list",
  redoControlLabel: "Redo",
  sourceCodeControlLabel: "Source code",
  strikeControlLabel: "Strikethrough",
  subscriptControlLabel: "Subscript",
  superscriptControlLabel: "Superscript",
  tasksControlLabel: "Task list",
  tasksLiftLabel: "Increase task level",
  tasksSinkLabel: "Decrease task level",
  underlineControlLabel: "Underline",
  undoControlLabel: "Undo",
  unlinkControlLabel: "Remove link",
};
