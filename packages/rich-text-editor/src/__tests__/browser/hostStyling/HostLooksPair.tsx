/* (c) Copyright Frontify Ltd., all rights reserved. */

// Mounted by hostStyling.ct.tsx: a component test mounts imported components, and the plugin list holds functions, which cannot travel as props.

import {
    RichTextEditor,
    RichTextRenderer,
    type RteDocument,
    type RtePlugin,
    withLegacyRichTextLimits,
} from '../../../index';
import {
    type ButtonLook,
    bulletListContent,
    type BulletListLook,
    bulletListPlugin,
    checkListContent,
    checkListPlugin,
    codeBlockContent,
    codeBlockPlugin,
    codeContent,
    codePlugin,
    fontColorContent,
    fontColorPlugin,
    type LinkAppearance,
    linkContent,
    linkPlugin,
    numberedListContent,
    type NumberedListLook,
    numberedListPlugin,
    quoteContent,
    type QuoteLook,
    quotePlugin,
    tableContent,
    tablePlugin,
    type TextLinkLook,
    type TextLook,
    textStyleContent,
    type TextStyleLook,
    textStylePlugin,
} from '../../../plugins';

import { BODY_QUOTE_LINK_DOCUMENT } from './hostStylingValues';

export type HostLooksPairProps = {
    body?: TextLook;
    quote?: QuoteLook;
    /** Every text look at once, given in place of `body` and `quote`. */
    look?: TextStyleLook;
    link?: TextLinkLook;
    buttons?: Partial<Record<LinkAppearance, ButtonLook>>;
    bulletLook?: BulletListLook;
    numberedLook?: NumberedListLook;
    /**
     * Whether the text takes its colour and font from the element around it.
     * @default false
     */
    inheritText?: boolean;
    /**
     * Whether the editor's list and check items may hold a text style, as `withLegacyRichTextLimits` allows.
     * @default false
     */
    itemTextStyles?: boolean;
    /**
     * The document both surfaces draw.
     * @default BODY_QUOTE_LINK_DOCUMENT
     */
    value?: RteDocument;
    /** What the editor shows while it is empty. */
    placeholder?: string;
};

const pluginsWithLooks = ({
    body,
    quote,
    look,
    link,
    buttons,
    bulletLook,
    numberedLook,
    inheritText,
}: HostLooksPairProps): RtePlugin[] => [
    textStylePlugin({ look: look ?? { body, quote }, inheritText }),
    bulletListPlugin({ look: bulletLook }),
    numberedListPlugin({ look: numberedLook }),
    checkListPlugin(),
    fontColorPlugin(),
    quotePlugin(),
    linkPlugin({ look: { text: link, button: buttons } }),
    codePlugin(),
    codeBlockPlugin(),
    tablePlugin(),
];

// The renderer gets content only, as a page that only shows documents would, so the looks must travel with the content.
const contentWithLooks = ({
    body,
    quote,
    look,
    link,
    buttons,
    bulletLook,
    numberedLook,
    inheritText,
}: HostLooksPairProps) => [
    textStyleContent({ look: look ?? { body, quote }, inheritText }),
    bulletListContent({ look: bulletLook }),
    numberedListContent({ look: numberedLook }),
    checkListContent,
    fontColorContent,
    quoteContent,
    linkContent({ look: { text: link, button: buttons } }),
    codeContent,
    codeBlockContent,
    tableContent,
];

/** The renderer and the editor side by side, drawing body text, lists, a quote and links with the same looks. */
export const HostLooksPair = ({
    value = BODY_QUOTE_LINK_DOCUMENT,
    itemTextStyles = false,
    placeholder,
    ...looks
}: HostLooksPairProps) => {
    let plugins = pluginsWithLooks(looks);
    if (itemTextStyles) {
        plugins = withLegacyRichTextLimits(plugins);
    }
    const content = contentWithLooks(looks);

    return (
        <>
            <div data-test-id="renderer">
                <RichTextRenderer value={value} plugins={content} />
            </div>
            <div data-test-id="editor">
                <RichTextEditor value={value} plugins={plugins} placeholder={placeholder} />
            </div>
        </>
    );
};
