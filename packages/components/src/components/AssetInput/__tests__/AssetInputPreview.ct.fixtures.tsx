/* (c) Copyright Frontify Ltd., all rights reserved. */

import { AssetInput } from '../AssetInput';

const ASSET_IMG =
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

export const SingleChildWithoutAddingPlaceholderSlots = () => (
    <AssetInput.Preview>
        <AssetInput.PreviewImage src={ASSET_IMG} alt="only" />
    </AssetInput.Preview>
);

export const FillUpTo4SlotsWhen2Children = () => (
    <AssetInput.Preview>
        <AssetInput.PreviewImage src={ASSET_IMG} alt="first" />
        <AssetInput.PreviewImage src={ASSET_IMG} alt="second" />
    </AssetInput.Preview>
);

export const Exactly4ChildrenWithoutPaddingWhen4 = () => (
    <AssetInput.Preview>
        <AssetInput.PreviewImage src={ASSET_IMG} alt="first" />
        <AssetInput.PreviewImage src={ASSET_IMG} alt="second" />
        <AssetInput.PreviewImage src={ASSET_IMG} alt="third" />
        <AssetInput.PreviewImage src={ASSET_IMG} alt="fourth" />
    </AssetInput.Preview>
);

export const TruncateTo4ChildrenWhenMoreThan4 = () => (
    <AssetInput.Preview>
        <AssetInput.PreviewImage src={ASSET_IMG} alt="first" />
        <AssetInput.PreviewImage src={ASSET_IMG} alt="second" />
        <AssetInput.PreviewImage src={ASSET_IMG} alt="third" />
        <AssetInput.PreviewImage src={ASSET_IMG} alt="fourth" />
        <AssetInput.PreviewImage src={ASSET_IMG} alt="fifth" />
    </AssetInput.Preview>
);
