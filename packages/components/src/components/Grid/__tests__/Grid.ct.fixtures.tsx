/* (c) Copyright Frontify Ltd., all rights reserved. */

import { Grid } from '../Grid';

const GRID_TEXT = 'sample grid';

export const Default = () => (
    <Grid data-test-id="grid-root">
        <div>{GRID_TEXT}1</div>
        <div>{GRID_TEXT}2</div>
        <div>{GRID_TEXT}3</div>
        <div>{GRID_TEXT}4</div>
        <div>{GRID_TEXT}5</div>
        <div>{GRID_TEXT}6</div>
        <div>{GRID_TEXT}7</div>
    </Grid>
);

export const CorrectColumnsCountsNumber = () => (
    <Grid columns={3} data-test-id="grid-root">
        <div>{GRID_TEXT}1</div>
        <div>{GRID_TEXT}2</div>
        <div>{GRID_TEXT}3</div>
        <div>{GRID_TEXT}4</div>
        <div>{GRID_TEXT}5</div>
        <div>{GRID_TEXT}6</div>
    </Grid>
);

export const CorrectColumnsCountsString = () => (
    <Grid columns="repeat(6, 1fr)" data-test-id="grid-root">
        <div>{GRID_TEXT}1</div>
        <div>{GRID_TEXT}2</div>
        <div>{GRID_TEXT}3</div>
        <div>{GRID_TEXT}4</div>
        <div>{GRID_TEXT}5</div>
        <div>{GRID_TEXT}6</div>
    </Grid>
);

export const NotInheritParentProps = () => (
    <Grid p="20px" m="50px" data-test-id="grid-root">
        <Grid data-test-id="flex-child">{GRID_TEXT}</Grid>
    </Grid>
);

export const SizeTokens = () => (
    <Grid
        p={9}
        m={12}
        gapX={6}
        gapY={10}
        minWidth={120}
        width={256}
        minHeight={18}
        height={20}
        bottom={16}
        top={15}
        right={14}
        left={13}
        data-test-id="grid-root"
    >
        <Grid data-test-id="flex-child">{GRID_TEXT}</Grid>
    </Grid>
);

export const ResponsiveComponent = () => (
    <Grid
        columns={{ base: 'repeat(1, 1fr)', md: 'repeat(2, 1fr)' }}
        rows={{ base: 'repeat(1, 1fr)', md: 'repeat(2, 1fr)' }}
        data-test-id="grid-root"
    >
        <div>{GRID_TEXT}1</div>
        <div>{GRID_TEXT}2</div>
        <div>{GRID_TEXT}3</div>
        <div>{GRID_TEXT}4</div>
        <div>{GRID_TEXT}5</div>
        <div>{GRID_TEXT}6</div>
    </Grid>
);

export const LangOnTheRootElement = () => (
    <Grid data-test-id="grid-root" lang="fr-CH">
        {GRID_TEXT}
    </Grid>
);
