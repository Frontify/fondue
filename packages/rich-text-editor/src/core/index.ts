/* (c) Copyright Frontify Ltd., all rights reserved. */

// The shared language: document shape, plugin contract, commands, registry.
// Imports from no other layer; plugins, renderer and editor all import here.

export {
    type ClearMarksOptions,
    type ClearMarksScope,
    EDITOR_SHORTCUTS,
    type EditorControlApi,
    type EditorShortcut,
    type FocusPosition,
    type InsertTextOptions,
    type InsertTextUndo,
    REDO_HOTKEY,
    type RteMarkState,
    type RteSelectionSnapshot,
    UNDO_HOTKEY,
} from './commands';
export { codeTextOf } from './codeText';
export {
    blockAttributeStyle,
    blockHtml,
    blockValueOf,
    buildContentRegistry,
    type ContentRegistry,
} from './contentRegistry';
export {
    type ParagraphBlock,
    type RteBlockNode,
    type RteDocumentOf,
    type RteInlineElementNode,
    type RteInlineNode,
    type RteTextNode,
    type StoredMarkValue,
} from './document';
export { inlineNodeText, storedInlineChildren } from './inlineText';
export { isEmpty } from './isEmpty';
export { directionOf, type ReadingDirection } from './textDirection';
export {
    type HotkeyEvent,
    type HotkeyModifier,
    isApplePlatform,
    matchesHotkey,
    type ParsedHotkey,
    parseHotkey,
} from './hotkeys';
export { attributeEntries, type HtmlAttributes, type HtmlSpec, safeStyleEntries, type StyleMap } from './htmlSpec';
export { DOCUMENT_GAP_VARIABLES, OWN_MARGIN_VARIABLES } from './documentContract';
export { isAllowedLookValue, LOOK_PROPERTIES, lookProperties, type TextLook } from './look';
export { ESCAPED_ENTITY_START, MARKDOWN_ENTITY_START, MAX_ORDINAL_DIGITS } from './markdownEscape';
export {
    type BlockAttributeDefinition,
    type BlockDefinition,
    type ContentModel,
    type DefaultStyle,
    defineBlock,
    defineContent,
    defineInline,
    defineMark,
    definePlugin,
    type EditProps,
    type GridRole,
    gridSpanOf,
    holdsText,
    type HotkeyHandler,
    type InlineDefinition,
    type MarkdownBlockForm,
    type MarkdownCodeForm,
    type MarkdownDelimiters,
    type MarkdownFence,
    type MarkdownInlineForm,
    type MarkdownInlineOutput,
    type MarkdownLinePrefix,
    type MarkdownListItem,
    type MarkdownMarkContent,
    type MarkdownMarkForm,
    type MarkdownMarkReadRule,
    type MarkdownReadRule,
    type MarkdownSuffixPattern,
    type MarkdownTextPattern,
    type MarkdownToken,
    type MarkClearRule,
    type MarkDefinition,
    type MarkParseRule,
    onlyTypeOf,
    type ParseRule,
    type Paste,
    type PasteHandler,
    type PasteSource,
    type RteBlockCommand,
    type RteContent,
    type RteContentDefinition,
    type RteDelimiterRule,
    type RteEditView,
    type RteHotkey,
    type RteIcon,
    type RteInputRule,
    type RteLabel,
    type RteLabelContext,
    type RteMarkPatternTrim,
    type RtePlugin,
    type RtePluginDefinition,
    type RteToolbarEntry,
    RTE_TOOLBAR_GROUPS,
    type RteToolbarGroup,
    type SelectedNode,
    type StyleParseRule,
    type ToolbarItemProps,
} from './plugin';
export {
    buildPluginRegistry,
    controlOf,
    isOwnActive,
    type OwnControl,
    type OwnType,
    ownTypeOf,
    type PluginRegistry,
    type RteShortcut,
    type RteShortcutOwner,
    type ToolbarEntry,
    toggleOwn,
} from './registry';
export { type RteDocumentIssue, type RteDocumentValidation, validateDocument } from './validateDocument';
export {
    ANY_LIST,
    DOCUMENT_VERSION,
    emptyDocument,
    INLINE_PLACEHOLDER,
    newerVersionOf,
    PARAGRAPH,
    WORD_START_CONTEXT,
} from './vocabulary';
