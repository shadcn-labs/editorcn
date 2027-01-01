export interface ExtensionLabels {
  addColumn: string;
  addColumnLeft: string;
  addColumnRight: string;
  addRow: string;
  addRowAbove: string;
  addRowBelow: string;
  aiAccept: string;
  aiAsk: string;
  aiCustom: string;
  aiDiscard: string;
  aiError: string;
  aiFollowUp: string;
  aiPlaceholder: string;
  aiRetry: string;
  aiSend: string;
  aiStop: string;
  aiWriting: string;
  alignCenter: string;
  alignLeft: string;
  alignRight: string;
  apply: string;
  callout: string;
  calloutDanger: string;
  calloutInfo: string;
  calloutNote: string;
  calloutTip: string;
  calloutType: string;
  calloutWarning: string;
  cancel: string;
  caption: string;
  captionPlaceholder: string;
  code: string;
  codeActions: string;
  columnActions: string;
  columns: string;
  copied: string;
  copy: string;
  copyCode: string;
  copyMarkdown: string;
  copySource: string;
  deleteColumn: string;
  deleteDiagram: string;
  deleteEmbed: string;
  deleteFile: string;
  deleteImage: string;
  deleteRow: string;
  deleteTable: string;
  diagram: string;
  diagramError: string;
  diagramLayout: string;
  diagramLine: string;
  diagramLines: string;
  diagramSource: string;
  duplicate: string;
  editDiagram: string;
  embed: string;
  embedAudio: string;
  embedAudioPlaceholder: string;
  embedHint: string;
  embedImage: string;
  embedImageHint: string;
  embedLink: string;
  embedOptions: string;
  embedPlaceholderHint: string;
  embedUrlPlaceholder: string;
  embedVideo: string;
  embedVideoPlaceholder: string;
  embedYouTube: string;
  embedYouTubePlaceholder: string;
  emoji: string;
  emptyDiagram: string;
  exportMarkdown: string;
  fileCopyLink: string;
  fileDownload: string;
  fileName: string;
  fileOptions: string;
  fileRename: string;
  fileReplace: string;
  fileShowCard: string;
  fileShowPreview: string;
  formatCode: string;
  fullWidth: string;
  headerRow: string;
  image: string;
  imageOptions: string;
  imagePlaceholder: string;
  imageUrlPlaceholder: string;
  importMarkdown: string;
  insertTable: string;
  invalidEmbedUrl: string;
  invalidImageUrl: string;
  invalidYouTubeUrl: string;
  language: string;
  languages: string;
  layoutCode: string;
  layoutPreview: string;
  layoutSplit: string;
  markdown: string;
  mergeCells: string;
  noResults: string;
  removeCallout: string;
  renderingDiagram: string;
  replaceLink: string;
  resetCalloutIcon: string;
  rowActions: string;
  rows: string;
  searchActions: string;
  searchLanguages: string;
  splitCell: string;
  tableActions: string;
  toApply: string;
  toCancel: string;
  upload: string;
  uploadImageHint: string;
  wrapCode: string;
}

export type ExtensionLabelKey = keyof ExtensionLabels;

export const DEFAULT_EXTENSION_LABELS: ExtensionLabels = {
  addColumn: "Add column",
  addColumnLeft: "Insert column left",
  addColumnRight: "Insert column right",
  addRow: "Add row",
  addRowAbove: "Insert row above",
  addRowBelow: "Insert row below",
  aiAccept: "Accept",
  aiAsk: "Ask AI",
  aiCustom: "Write a prompt…",
  aiDiscard: "Discard",
  aiError: "Something went wrong.",
  aiFollowUp: "Tell AI what to change…",
  aiPlaceholder: "Ask AI to edit or write…",
  aiRetry: "Try again",
  aiSend: "Send",
  aiStop: "Stop",
  aiWriting: "AI is writing…",
  alignCenter: "Align center",
  alignLeft: "Align left",
  alignRight: "Align right",
  apply: "Apply",
  callout: "Callout",
  calloutDanger: "Danger",
  calloutInfo: "Info",
  calloutNote: "Note",
  calloutTip: "Tip",
  calloutType: "Change callout type",
  calloutWarning: "Warning",
  cancel: "Cancel",
  caption: "Caption",
  captionPlaceholder: "Write a caption...",
  code: "Code",
  codeActions: "More",
  columnActions: "Column actions",
  columns: "Columns",
  copied: "Copied",
  copy: "Copy",
  copyCode: "Copy code",
  copyMarkdown: "Copy as Markdown",
  copySource: "Copy source",
  deleteColumn: "Delete column",
  deleteDiagram: "Delete",
  deleteEmbed: "Delete embed",
  deleteFile: "Delete file",
  deleteImage: "Delete image",
  deleteRow: "Delete row",
  deleteTable: "Delete table",
  diagram: "Diagram",
  diagramError: "Failed to render diagram",
  diagramLayout: "Layout",
  diagramLine: "line",
  diagramLines: "lines",
  diagramSource: "Mermaid source",
  duplicate: "Duplicate",
  editDiagram: "Edit",
  embed: "Embed",
  embedAudio: "Audio",
  embedAudioPlaceholder: "Add audio",
  embedHint: "YouTube links and audio, image or video files",
  embedImage: "Embed image",
  embedImageHint: "Works with any image from the web",
  embedLink: "Embed link",
  embedOptions: "Embed options",
  embedPlaceholderHint: "Paste a link to embed it",
  embedUrlPlaceholder: "Paste the link...",
  embedVideo: "Video",
  embedVideoPlaceholder: "Add a video",
  embedYouTube: "YouTube",
  embedYouTubePlaceholder: "Add a YouTube video",
  emoji: "Emoji",
  emptyDiagram: "Empty diagram",
  exportMarkdown: "Export Markdown",
  fileCopyLink: "Copy link",
  fileDownload: "Download",
  fileName: "File name",
  fileOptions: "File options",
  fileRename: "Rename",
  fileReplace: "Replace file",
  fileShowCard: "Show as card",
  fileShowPreview: "Show preview",
  formatCode: "Format code",
  fullWidth: "Full width",
  headerRow: "Header row",
  image: "Image",
  imageOptions: "Image options",
  imagePlaceholder: "Add an image",
  imageUrlPlaceholder: "Paste the image link...",
  importMarkdown: "Import Markdown",
  insertTable: "Insert table",
  invalidEmbedUrl: "Enter a valid link",
  invalidImageUrl: "Please enter a valid URL",
  invalidYouTubeUrl: "Enter a YouTube video link",
  language: "Language",
  languages: "Languages",
  layoutCode: "Code",
  layoutPreview: "Preview",
  layoutSplit: "Split",
  markdown: "Markdown",
  mergeCells: "Merge cells",
  noResults: "No results",
  removeCallout: "Remove callout",
  renderingDiagram: "Rendering diagram...",
  replaceLink: "Replace link",
  resetCalloutIcon: "Use default icon",
  rowActions: "Row actions",
  rows: "Rows",
  searchActions: "Search actions",
  searchLanguages: "Search for a language",
  splitCell: "Split cell",
  tableActions: "Table actions",
  toApply: "to apply",
  toCancel: "to cancel",
  upload: "Upload",
  uploadImageHint: "Drag & drop or click to upload",
  wrapCode: "Wrap code",
};
