/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/test';
import sinon from 'sinon';

import { type PlaceholderWithUploadAndBrowseActions } from './AssetInputPlaceholder.ct.fixtures';

const UPLOAD_TEST_ID = 'fondue-asset-input-upload';
const UPLOAD_FILE_TEST_ID = 'fondue-asset-input-upload-file';
const BROWSE_TEST_ID = 'fondue-asset-input-browse';

test('should render placeholder with upload and browse actions', async ({ mount }) => {
    const onBrowse = sinon.spy();
    const onFileChange = sinon.spy();
    const wrapper = await mount<typeof PlaceholderWithUploadAndBrowseActions>(
        'AssetInputPlaceholder/PlaceholderWithUploadAndBrowseActions',
        {
            onFileChange,
            onBrowse,
        },
    );
    await expect(wrapper.getByTestId(UPLOAD_TEST_ID)).toBeVisible();
    await expect(wrapper.getByTestId(BROWSE_TEST_ID)).toBeVisible();

    await wrapper.getByTestId(BROWSE_TEST_ID).click();
    expect(onBrowse.calledOnce).toBe(true);

    await wrapper.getByTestId(UPLOAD_FILE_TEST_ID).setInputFiles({
        name: 'test.png',
        mimeType: 'image/png',
        buffer: Buffer.from('x'),
    });
    expect(onFileChange.calledOnce).toBe(true);
});

test('should render placeholder with upload only', async ({ mount }) => {
    const wrapper = await mount('AssetInputPlaceholder/PlaceholderWithUpload');
    await expect(wrapper.getByTestId(UPLOAD_TEST_ID)).toBeVisible();
    await expect(wrapper.getByTestId(BROWSE_TEST_ID)).toHaveCount(0);
});

test('should render placeholder with browse only', async ({ mount }) => {
    const wrapper = await mount('AssetInputPlaceholder/PlaceholderWithBrowse');
    await expect(wrapper.getByTestId(BROWSE_TEST_ID)).toBeVisible();
    await expect(wrapper.getByTestId(UPLOAD_TEST_ID)).toHaveCount(0);
});

test('should render upload before browse regardless of child order', async ({ mount }) => {
    const wrapper = await mount('AssetInputPlaceholder/UploadBeforeBrowseRegardlessOfChildOrder');
    const uploadBox = await wrapper.getByTestId(UPLOAD_TEST_ID).boundingBox();
    const browseBox = await wrapper.getByTestId(BROWSE_TEST_ID).boundingBox();
    expect(uploadBox).not.toBeNull();
    expect(browseBox).not.toBeNull();
    expect(uploadBox!.x).toBeLessThan(browseBox!.x);
});
