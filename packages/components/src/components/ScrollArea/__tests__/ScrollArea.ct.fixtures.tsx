/* (c) Copyright Frontify Ltd., all rights reserved. */

import { ScrollArea } from '../ScrollArea';

const SCROLLAREA_ROOT_TEST_ID = 'fondue-scroll-area';
const SCROLLAREA_CONTENT_TEST_ID = 'fondue-scroll-area-content';

export const DefaultProps = () => (
    <ScrollArea data-test-id={SCROLLAREA_ROOT_TEST_ID}>
        <div style={{ height: '1000px', width: '1000px' }}>Scrollable content</div>
    </ScrollArea>
);

export const CustomMaxHeightAndMaxWidth = () => (
    <ScrollArea maxHeight="500px" maxWidth="800px" data-test-id={SCROLLAREA_ROOT_TEST_ID}>
        <div style={{ height: '1000px', width: '1000px' }}>Scrollable content</div>
    </ScrollArea>
);

export const ScrollbarsOnHover = () => (
    <ScrollArea maxHeight="300px" maxWidth="300px" data-test-id={SCROLLAREA_ROOT_TEST_ID}>
        <div style={{ height: '1000px', width: '1000px' }}>Scrollable content</div>
    </ScrollArea>
);

export const ScrollbarsAlways = () => (
    <ScrollArea type="always" data-test-id={SCROLLAREA_ROOT_TEST_ID}>
        Scrollable content
    </ScrollArea>
);

export const ScrollbarsOnlyWhenContentOverflows = () => (
    <ScrollArea type="auto" maxHeight="300px" maxWidth="300px" data-test-id={SCROLLAREA_ROOT_TEST_ID}>
        Scrollable content
    </ScrollArea>
);

export const ScrollbarsOnlyWhenContentOverflowsAnd = () => (
    <ScrollArea type="auto" maxHeight="300px" maxWidth="300px" data-test-id={SCROLLAREA_ROOT_TEST_ID}>
        <div style={{ height: '1000px', width: '1000px' }}>Scrollable content</div>
    </ScrollArea>
);

export const ScrollbarsOnlyWhenScrolling = () => (
    <ScrollArea type="scroll" maxHeight="300px" maxWidth="300px" data-test-id={SCROLLAREA_ROOT_TEST_ID}>
        <div style={{ height: '1000px', width: '1000px' }}>Scrollable content</div>
    </ScrollArea>
);

export const ScrollsContentVerticallyByDraggingTheScrollbarThumb = () => (
    <ScrollArea maxHeight="300px" maxWidth="300px" data-test-id={SCROLLAREA_ROOT_TEST_ID}>
        <div style={{ height: '1000px', width: '100%' }}>
            {Array.from({ length: 20 }, (_, i) => (
                <p key={i} data-test-id={`paragraph-${i}`}>
                    Paragraph {i + 1}
                </p>
            ))}
        </div>
    </ScrollArea>
);

export const ScrollsContentHorizontallyByDraggingTheScrollbarThumb = () => (
    <ScrollArea maxHeight="300px" maxWidth="300px" data-test-id={SCROLLAREA_ROOT_TEST_ID}>
        <div style={{ height: '100%', width: '1000px' }}>
            <p style={{ whiteSpace: 'nowrap' }} data-test-id="long-text">
                {Array.from({ length: 50 }, (_, i) => `Word${i} `).join('')}
            </p>
        </div>
    </ScrollArea>
);

export const NoPadding = () => (
    <ScrollArea data-test-id={SCROLLAREA_ROOT_TEST_ID}>
        <div />
    </ScrollArea>
);

export const TightPadding = () => (
    <ScrollArea padding="tight" data-test-id={SCROLLAREA_ROOT_TEST_ID}>
        <div />
    </ScrollArea>
);

export const CompactPadding = () => (
    <ScrollArea padding="compact" data-test-id={SCROLLAREA_ROOT_TEST_ID}>
        <div />
    </ScrollArea>
);

export const ComfortablePadding = () => (
    <ScrollArea padding="comfortable" data-test-id={SCROLLAREA_ROOT_TEST_ID}>
        <div />
    </ScrollArea>
);

export const SpaciousPadding = () => (
    <ScrollArea padding="spacious" data-test-id={SCROLLAREA_ROOT_TEST_ID}>
        <div />
    </ScrollArea>
);

export const WithoutGutter = () => (
    <ScrollArea maxHeight={500} maxWidth={600} data-test-id={SCROLLAREA_ROOT_TEST_ID}>
        <div data-test-id={SCROLLAREA_CONTENT_TEST_ID} style={{ height: '1000px', width: '100%' }}>
            Scrollable content
        </div>
    </ScrollArea>
);

export const Gutter = () => (
    <ScrollArea maxHeight={500} maxWidth={600} scrollbarGutter="stable" data-test-id={SCROLLAREA_ROOT_TEST_ID}>
        <div data-test-id={SCROLLAREA_CONTENT_TEST_ID} style={{ height: '1000px', width: '100%' }}>
            Scrollable content
        </div>
    </ScrollArea>
);

export const GutterWhenTypeIsAlways = () => (
    <ScrollArea maxHeight={500} maxWidth={600} type="always" data-test-id={SCROLLAREA_ROOT_TEST_ID}>
        <div data-test-id={SCROLLAREA_CONTENT_TEST_ID} style={{ height: '1000px', width: '100%' }}>
            Scrollable content
        </div>
    </ScrollArea>
);

export const ProgrammaticallyScrollsVerticallyUsingRef = () => (
    <ScrollArea maxHeight="300px" maxWidth="300px" type="always" data-test-id={SCROLLAREA_ROOT_TEST_ID}>
        <div style={{ height: '1000px' }}>
            {Array.from({ length: 50 }, (_, i) => (
                <p key={i} data-test-id={`paragraph-${i}`}>
                    Paragraph {i + 1}
                </p>
            ))}
        </div>
    </ScrollArea>
);

export const ProgrammaticallyScrollsHorizontallyUsingRef = () => (
    <ScrollArea maxHeight="300px" maxWidth="300px" type="always" data-test-id={SCROLLAREA_ROOT_TEST_ID}>
        <div style={{ width: '1000px' }}>
            <p style={{ whiteSpace: 'nowrap' }}>{Array.from({ length: 100 }, (_, i) => `Word${i} `).join('')}</p>
        </div>
    </ScrollArea>
);

export const ReadsScrollPositionAndDimensionsViaViewportRef = () => (
    <ScrollArea maxHeight="300px" maxWidth="300px" type="always" data-test-id={SCROLLAREA_ROOT_TEST_ID}>
        <div style={{ height: '1000px', width: '1000px' }}>Scrollable content</div>
    </ScrollArea>
);
