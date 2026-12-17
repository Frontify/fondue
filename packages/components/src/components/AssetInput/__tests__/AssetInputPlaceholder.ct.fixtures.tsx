/* (c) Copyright Frontify Ltd., all rights reserved. */

import { AssetInput } from '../AssetInput';

export const PlaceholderWithUploadAndBrowseActions = ({
    onFileChange,
    onBrowse,
}: {
    onFileChange: (...args: unknown[]) => void;
    onBrowse: () => void;
}) => (
    <AssetInput.Placeholder>
        <AssetInput.UploadInput acceptFileType="image/*" onSelect={onFileChange} />
        <AssetInput.BrowseInput onBrowse={onBrowse} />
    </AssetInput.Placeholder>
);

export const PlaceholderWithUpload = () => (
    <AssetInput.Placeholder>
        <AssetInput.UploadInput acceptFileType="image/*" onSelect={() => {}} />
    </AssetInput.Placeholder>
);

export const PlaceholderWithBrowse = () => (
    <AssetInput.Placeholder>
        <AssetInput.BrowseInput onBrowse={() => {}} />
    </AssetInput.Placeholder>
);

export const UploadBeforeBrowseRegardlessOfChildOrder = () => (
    <AssetInput.Placeholder>
        <AssetInput.BrowseInput onBrowse={() => {}} />
        <AssetInput.UploadInput acceptFileType="image/*" onSelect={() => {}} />
    </AssetInput.Placeholder>
);
