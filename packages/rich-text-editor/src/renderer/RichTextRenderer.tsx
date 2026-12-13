/* (c) Copyright Frontify Ltd., all rights reserved. */

import { memo, type ReactNode, useMemo } from 'react';

import { documentRootSpec, type DocumentRootSpecOptions, topLevelBlockNode } from '#/codecs/html/documentTree';
import { type RteBlockNode, type RteDocumentOf } from '#/core/model';
import { type RtePlugin } from '#/core/plugin';
import {
    buildContentRegistry,
    type ContentRegistry,
    type RteContent,
    type TypeIndexed,
    withTypeIndexes,
} from '#/core/schema';

import { specToReact, toReact } from './toReact';

export type RendererProps<TBlock extends RteBlockNode = RteBlockNode> = DocumentRootSpecOptions & {
    value: RteDocumentOf<TBlock>;
    /**
     * The plugins, or only their content, whose markup draws the document. A node
     * shows its `render.component`, else its `toHtml`. A node whose plugin is
     * missing is skipped (a block keeps its content), with a warning in development.
     */
    plugins: readonly (RtePlugin | RteContent)[];
};

type RegistryRendererProps = DocumentRootSpecOptions & {
    value: RteDocumentOf;
    registry: ContentRegistry;
};

type BlockProps = Pick<TypeIndexed<RteBlockNode>, 'typeIndex'> & {
    block: RteBlockNode;
    registry: ContentRegistry;
};

/** One top-level block, memoized on the block itself: the editor keeps the same object for untouched blocks, so an edit redraws only its block. */
const Block = memo(({ block, typeIndex, registry }: BlockProps): ReactNode => {
    const drawn = topLevelBlockNode({ item: block, typeIndex }, registry, { useComponents: true });
    return drawn === null ? null : toReact([drawn]);
});

/** The renderer for an already built registry, so the editor's readonly view doesn't gather plugins twice. */
export const RegistryRenderer = ({
    id,
    value,
    registry,
    className,
    'data-test-id': dataTestId,
}: RegistryRendererProps): ReactNode =>
    specToReact(
        documentRootSpec(registry, { id, className, 'data-test-id': dataTestId }),
        // Blocks carry no id; position is the only key, and the memo skips unchanged ones.
        withTypeIndexes(value.blocks).map(({ item, typeIndex }, index) => (
            // eslint-disable-next-line @eslint-react/no-array-index-key
            <Block key={index} block={item} typeIndex={typeIndex} registry={registry} />
        )),
    );

/** A stored document as React, with no editing engine: readonly display, client or server. */
export const RichTextRenderer = <TBlock extends RteBlockNode = RteBlockNode>({
    id,
    value,
    plugins,
    className,
    'data-test-id': dataTestId,
}: RendererProps<TBlock>): ReactNode => {
    const registry = useMemo(() => buildContentRegistry(plugins), [plugins]);

    return (
        <RegistryRenderer id={id} value={value} registry={registry} className={className} data-test-id={dataTestId} />
    );
};
