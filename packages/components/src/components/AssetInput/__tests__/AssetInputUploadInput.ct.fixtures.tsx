/* (c) Copyright Frontify Ltd., all rights reserved. */

import { AssetInput } from '../AssetInput';

export const PropagateAcceptFileTypeToTheFileInput = () => (
    <AssetInput.UploadInput acceptFileType="image/png,image/jpeg" onSelect={() => {}} />
);

export const PropagateAllowMultipleTrueToTheFileInput = () => (
    <AssetInput.UploadInput acceptFileType="image/*" allowMultiple onSelect={() => {}} />
);

export const DefaultAllowMultipleToFalse = () => (
    <AssetInput.UploadInput acceptFileType="image/*" onSelect={() => {}} />
);

export const CallOnSelectWhenAFileIsChosen = ({ onSelect }: { onSelect: (...args: unknown[]) => void }) => (
    <AssetInput.UploadInput acceptFileType="image/*" onSelect={onSelect} />
);
