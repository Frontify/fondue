/* (c) Copyright Frontify Ltd., all rights reserved. */

import { IconArrowCircleUp, IconMusicNote } from '@frontify/fondue-icons';

import { Flex } from '../../Flex/Flex';
import { AssetInput } from '../AssetInput';

const ASSET_IMG =
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

export const SetDataOpenWhenIsOpenIsTrue = () => (
    <AssetInput.Root orientation="horizontal" isOpen onPress={() => {}}>
        <AssetInput.Title>foo1</AssetInput.Title>
    </AssetInput.Root>
);

export const DefaultToHorizontalOrientation = () => (
    <AssetInput.Root onPress={() => {}}>
        <AssetInput.Title>foo1</AssetInput.Title>
    </AssetInput.Root>
);

export const CallOnPressWhenRootIsClicked = ({ onPress }: { onPress: () => void }) => (
    <AssetInput.Root orientation="horizontal" isOpen={false} onPress={onPress}>
        <AssetInput.Title>foo1</AssetInput.Title>
    </AssetInput.Root>
);

export const NotRotateCaretWhenIsOpenIsFalse = () => (
    <AssetInput.Root orientation="horizontal" isOpen={false} onPress={() => {}}>
        <AssetInput.Title>foo1</AssetInput.Title>
    </AssetInput.Root>
);

export const SingleImagePreviewWithTitleAndMetadataInput = ({
    orientation,
}: {
    orientation: 'horizontal' | 'vertical';
}) => (
    <AssetInput.Root orientation={orientation} isOpen={false} onPress={() => {}}>
        <AssetInput.Preview>
            <AssetInput.PreviewImage src={ASSET_IMG} alt="asset preview" />
        </AssetInput.Preview>
        <AssetInput.Title>foo1</AssetInput.Title>
        <AssetInput.Metadata>
            <AssetInput.MetadataItem>
                <Flex align="center" gap={0.5}>
                    <IconArrowCircleUp size="16" />
                    Uploaded
                </Flex>
            </AssetInput.MetadataItem>
            <AssetInput.MetadataItem>JPG</AssetInput.MetadataItem>
            <AssetInput.MetadataItem>2000 bytes</AssetInput.MetadataItem>
        </AssetInput.Metadata>
    </AssetInput.Root>
);

export const SingleIconPreviewWithTitleAndMetadataInput = ({
    orientation,
}: {
    orientation: 'horizontal' | 'vertical';
}) => (
    <AssetInput.Root orientation={orientation} isOpen={false} onPress={() => {}}>
        <AssetInput.Preview>
            <AssetInput.PreviewIcon>
                <IconMusicNote />
            </AssetInput.PreviewIcon>
        </AssetInput.Preview>
        <AssetInput.Title>foo1</AssetInput.Title>
        <AssetInput.Metadata>
            <AssetInput.MetadataItem>Uploaded</AssetInput.MetadataItem>
            <AssetInput.MetadataItem>JPG</AssetInput.MetadataItem>
            <AssetInput.MetadataItem>2000 bytes</AssetInput.MetadataItem>
        </AssetInput.Metadata>
    </AssetInput.Root>
);

export const PreviewLoadingWithTitleAndMetadataInput = ({
    orientation,
}: {
    orientation: 'horizontal' | 'vertical';
}) => (
    <AssetInput.Root orientation={orientation} isOpen={false} onPress={() => {}}>
        <AssetInput.Preview>
            <AssetInput.PreviewLoading />
        </AssetInput.Preview>
        <AssetInput.Title>foo1</AssetInput.Title>
        <AssetInput.Metadata>
            <AssetInput.MetadataItem>
                <Flex align="center" gap={0.5}>
                    <IconArrowCircleUp size="16" />
                    Uploaded
                </Flex>
            </AssetInput.MetadataItem>
            <AssetInput.MetadataItem>JPG</AssetInput.MetadataItem>
            <AssetInput.MetadataItem>2000 bytes</AssetInput.MetadataItem>
        </AssetInput.Metadata>
    </AssetInput.Root>
);

export const MixedMultiplePreviewWithTitleAndMetadataInput = ({
    orientation,
}: {
    orientation: 'horizontal' | 'vertical';
}) => (
    <AssetInput.Root orientation={orientation} isOpen={false} onPress={() => {}}>
        <AssetInput.Preview>
            <AssetInput.PreviewImage src={ASSET_IMG} alt="first" />
            <AssetInput.PreviewImage src={ASSET_IMG} alt="second" />
            <AssetInput.PreviewIcon>
                <IconMusicNote />
            </AssetInput.PreviewIcon>
            <AssetInput.PreviewLoading />
        </AssetInput.Preview>
        <AssetInput.Title>3 assets</AssetInput.Title>
        <AssetInput.Metadata>
            <AssetInput.MetadataItem>2 locations</AssetInput.MetadataItem>
        </AssetInput.Metadata>
    </AssetInput.Root>
);
