/* (c) Copyright Frontify Ltd., all rights reserved. */

import { DragLineHarness } from './testutils/DragLineHarness';

export const NothingWhenGivenNullData = () => <DragLineHarness data={null} multiSelect={false} />;

export const PositionedLineWhenGivenTopAndLeftOffsets = () => (
    <DragLineHarness data={{ top: 42, left: 0 }} multiSelect={false} />
);

export const KeepsRootLevelDropsFullWidthInMulti = () => (
    <DragLineHarness data={{ top: 42, left: 0 }} multiSelect={true} />
);

export const AlignsTheLineWithTheTargetChevron32px = () => (
    <DragLineHarness data={{ top: 42, left: 32 }} multiSelect={false} />
);

export const ShiftsTheLineByTheCheckboxAndHandle = () => (
    <DragLineHarness data={{ top: 42, left: 32 }} multiSelect={true} />
);

export const AlignsTheLineFromTheInlineStart = () => (
    <DragLineHarness dir="rtl" data={{ top: 42, left: 32 }} multiSelect={false} />
);

export const ShiftsTheLineByTheLeadingColumns = () => (
    <DragLineHarness dir="rtl" data={{ top: 42, left: 32 }} multiSelect={true} />
);

export const KeepsRootLevelDropsFullWidthInRTL = () => (
    <DragLineHarness dir="rtl" data={{ top: 42, left: 0 }} multiSelect={false} />
);
