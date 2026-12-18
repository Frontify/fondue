/* (c) Copyright Frontify Ltd., all rights reserved. */

/** Dev-only warning for a command naming a type no mounted plugin provides (a typo, or a missing plugin); the command itself does nothing. */
export const warnUnknownType = (command: string, type: string): void => {
    if (process.env.NODE_ENV === 'production') {
        return;
    }
    console.warn(`[RichTextEditor] ${command}("${type}") does nothing: no mounted plugin provides "${type}".`);
};

/** Dev-only warning for a block command naming a type that is not a block (an inline element); the command itself does nothing. */
export const warnNotBlockType = (command: string, type: string): void => {
    if (process.env.NODE_ENV === 'production') {
        return;
    }
    console.warn(`[RichTextEditor] ${command}("${type}") does nothing: "${type}" is not a block type.`);
};

/** Dev-only warning for a block command naming a type that cannot be created empty (its content is required); the command itself does nothing. */
export const warnBlockNotCreatable = (command: string, type: string): void => {
    if (process.env.NODE_ENV === 'production') {
        return;
    }
    console.warn(`[RichTextEditor] ${command}("${type}") does nothing: "${type}" cannot be created empty.`);
};

const warnedUnknown = new Set<string>();

/** Dev-only warning, once per type, for content in a document that no mounted plugin provides; it is kept as it is. */
export const warnUnknownContent = (kind: 'block' | 'inline' | 'mark', type: string): void => {
    if (process.env.NODE_ENV === 'production' || warnedUnknown.has(`${kind}:${type}`)) {
        return;
    }
    warnedUnknown.add(`${kind}:${type}`);
    console.warn(
        `[RichTextEditor] Unknown ${kind} type "${type}" kept as it is but cannot be edited. Did you forget to pass the plugin that defines it in \`plugins\`?`,
    );
};

/** Dev-only warning, once per parent and type, for a known block its parent can never hold; it is kept as it is. */
export const warnUnholdableBlock = (parent: string, type: string): void => {
    if (process.env.NODE_ENV === 'production' || warnedUnknown.has(`unholdable:${parent}:${type}`)) {
        return;
    }
    warnedUnknown.add(`unholdable:${parent}:${type}`);
    console.warn(
        `[RichTextEditor] Block type "${type}" kept as it is but cannot be edited: its parent "${parent}" cannot hold it.`,
    );
};

/** Dev-only warning, once per type, for a stored block of code that holds marks or inline elements; it is kept as it is. */
export const warnUnplainCode = (type: string): void => {
    if (process.env.NODE_ENV === 'production' || warnedUnknown.has(`unplainCode:${type}`)) {
        return;
    }
    warnedUnknown.add(`unplainCode:${type}`);
    console.warn(
        `[RichTextEditor] Block type "${type}" kept as it is but cannot be edited: it holds marks or inline elements a block of code cannot hold.`,
    );
};

/** Dev-only warning, once per owner and key, for a stored key that no mounted plugin declares; it is kept as it is. */
export const warnUndeclaredKey = (owner: string, key: string): void => {
    if (process.env.NODE_ENV === 'production' || warnedUnknown.has(`key:${owner}:${key}`)) {
        return;
    }
    warnedUnknown.add(`key:${owner}:${key}`);
    console.warn(
        `[RichTextEditor] Key "${key}" on ${owner} is declared by no mounted plugin: kept as it is, but not shown or edited. Did you forget to pass the plugin that defines it in \`plugins\`?`,
    );
};
