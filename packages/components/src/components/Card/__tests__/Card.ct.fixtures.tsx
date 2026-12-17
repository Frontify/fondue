/* (c) Copyright Frontify Ltd., all rights reserved. */

import { IconFolderFilled } from '@frontify/fondue-icons';

import { Dropdown } from '../../Dropdown/Dropdown';
import { RouterProvider } from '../../RouterProvider/RouterProvider';
import { Card } from '../Card';

const CARD_TEST_ID = 'test-card';
// 1x1 transparent gif, so the image element lays out without a network request.
const TRANSPARENT_GIF = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
const LONG_DESCRIPTION = Array.from({ length: 12 }, () => 'Central home for all campaign creative.').join(' ');
const LONG_TITLE = 'A very long asset title that needs every pixel of the card footer to show';
const designCard = (selected: boolean) => (
    <RouterProvider navigate={() => {}} useHref={(path) => path}>
        <div style={{ width: 320 }}>
            <Card.Root
                data-test-id={CARD_TEST_ID}
                href="/page"
                onSelect={() => {}}
                selected={selected}
                aria-label="Card"
            >
                <Card.Banner>
                    <Card.BannerImage src={TRANSPARENT_GIF} />
                </Card.Banner>
                <Card.Badges>
                    <span data-test-id="badge">New</span>
                </Card.Badges>
                <Card.ThumbnailIcon>
                    <svg />
                </Card.ThumbnailIcon>
                <Card.Title>Card title</Card.Title>
                <Card.Description>Secondary text</Card.Description>
                <Card.Action>
                    <Card.ActionButton aria-label="Settings">
                        <svg width="16" height="16" />
                    </Card.ActionButton>
                </Card.Action>
            </Card.Root>
        </div>
    </RouterProvider>
);

export const BorderOnTheSelectedState = () => (
    <RouterProvider navigate={() => {}} useHref={(path) => path}>
        <Card.Root data-test-id={CARD_TEST_ID} href="/page" onSelect={() => {}} selected aria-label="Card">
            <Card.Title>Card title</Card.Title>
        </Card.Root>
    </RouterProvider>
);

export const NotRenderTheCardBorderWhenNotSelected = () => (
    <RouterProvider navigate={() => {}} useHref={(path) => path}>
        <Card.Root data-test-id={CARD_TEST_ID} href="/page" onSelect={() => {}} selected={false} aria-label="Card">
            <Card.Title>Card title</Card.Title>
        </Card.Root>
    </RouterProvider>
);

export const SelectableCard = ({ selected }: { selected: boolean }) => (
    <RouterProvider navigate={() => {}} useHref={(path) => path}>
        <Card.Root data-test-id={CARD_TEST_ID} href="/page" onSelect={() => {}} selected={selected} aria-label="Card">
            <Card.Banner>
                <Card.BannerImage src={TRANSPARENT_GIF} />
            </Card.Banner>
            <Card.Title>Card title</Card.Title>
        </Card.Root>
    </RouterProvider>
);

export const PadASmallPaddedBannerImageBy16px = () => (
    <Card.Root data-test-id={CARD_TEST_ID}>
        <Card.Banner>
            <Card.BannerImage data-test-id="banner-image" src={TRANSPARENT_GIF} alt="" fit="contain" padding="small" />
        </Card.Banner>
    </Card.Root>
);

export const ApplyInnerPaddingToAPaddedBannerImage = () => (
    <Card.Root data-test-id={CARD_TEST_ID}>
        <Card.Banner>
            <Card.BannerImage data-test-id="banner-image" src={TRANSPARENT_GIF} alt="" fit="contain" padding="medium" />
        </Card.Banner>
    </Card.Root>
);

export const ColorTheWholeDropTargetCardAndShow = () => (
    <Card.Root data-test-id={CARD_TEST_ID} dropTarget>
        <Card.Banner data-test-id="banner">
            <Card.BannerIcon data-test-id="banner-icon">
                <svg />
            </Card.BannerIcon>
        </Card.Banner>
    </Card.Root>
);

export const KeepTheDropTargetColorOnAHovered = () => (
    <RouterProvider navigate={() => {}} useHref={(path) => path}>
        <Card.Root data-test-id={CARD_TEST_ID} href="/page" aria-label="Card" selected onSelect={() => {}} dropTarget>
            <Card.Banner>
                <Card.BannerIcon>
                    <svg />
                </Card.BannerIcon>
            </Card.Banner>
        </Card.Root>
    </RouterProvider>
);

export const KeepTheBannerBackgroundDimOnHover = () => (
    <RouterProvider navigate={() => {}} useHref={(path) => path}>
        <Card.Root data-test-id={CARD_TEST_ID} href="/page" aria-label="Card">
            <Card.Banner data-test-id="banner">
                <Card.BannerIcon>
                    <svg />
                </Card.BannerIcon>
            </Card.Banner>
        </Card.Root>
    </RouterProvider>
);

export const NotTransitionTheRootBackgroundColor = () => (
    <RouterProvider navigate={() => {}} useHref={(path) => path}>
        <Card.Root data-test-id={CARD_TEST_ID} href="/page" aria-label="Card">
            <Card.Title>Card title</Card.Title>
        </Card.Root>
    </RouterProvider>
);

export const FadeTheHoverTintInOnHover = () => (
    <RouterProvider navigate={() => {}} useHref={(path) => path}>
        <Card.Root data-test-id={CARD_TEST_ID} href="/page" aria-label="Card">
            <Card.Banner>
                <Card.BannerImage src={TRANSPARENT_GIF} />
            </Card.Banner>
            <Card.Title>Card title</Card.Title>
        </Card.Root>
    </RouterProvider>
);

export const NotShowTheHoverTintOnANon = () => (
    <Card.Root data-test-id={CARD_TEST_ID}>
        <Card.Title>Card title</Card.Title>
    </Card.Root>
);

export const LangOnTheCardRoot = () => (
    <Card.Root data-test-id={CARD_TEST_ID} lang="fr-CH">
        <Card.Title>Card title</Card.Title>
    </Card.Root>
);

export const FadeTheBannerDescriptionInOnHover = () => (
    <RouterProvider navigate={() => {}} useHref={(path) => path}>
        <div style={{ width: 280 }}>
            <Card.Root data-test-id={CARD_TEST_ID} href="/page" aria-label="Card">
                <Card.Banner>
                    <Card.BannerDescription data-test-id="banner-description">Description</Card.BannerDescription>
                </Card.Banner>
                <Card.Title>Card title</Card.Title>
            </Card.Root>
        </div>
    </RouterProvider>
);

export const TransitionTheBannerDescriptionWithA100msEase = () => (
    <Card.Root>
        <Card.Banner>
            <Card.BannerDescription data-test-id="banner-description">Description</Card.BannerDescription>
        </Card.Banner>
    </Card.Root>
);

export const RevealTheBannerDescriptionWhileTheCard = () => (
    <Card.Root>
        <Card.Banner>
            <Card.BannerDescription data-test-id="banner-description">Description</Card.BannerDescription>
        </Card.Banner>
        <Card.Action>
            <Card.ActionButton aria-label="Settings">
                <svg />
            </Card.ActionButton>
        </Card.Action>
    </Card.Root>
);

export const ClampALongBannerDescriptionToTheLines = () => (
    <div style={{ width: 280 }}>
        <Card.Root>
            <Card.Banner data-test-id="banner">
                <Card.BannerDescription data-test-id="banner-description">{LONG_DESCRIPTION}</Card.BannerDescription>
            </Card.Banner>
        </Card.Root>
    </div>
);

export const CenterTheBannerDescriptionInTheBanner = () => (
    <div style={{ width: 280 }}>
        <Card.Root>
            <Card.Banner data-test-id="banner">
                <Card.BannerDescription data-test-id="banner-description">Description</Card.BannerDescription>
            </Card.Banner>
        </Card.Root>
    </div>
);

export const StartTheBannerDescriptionBelowTheCheckbox = () => (
    <RouterProvider navigate={() => {}} useHref={(path) => path}>
        <div style={{ width: 280 }}>
            <Card.Root href="/page" onSelect={() => {}} selected={false} aria-label="Card">
                <Card.Banner data-test-id="banner">
                    <Card.BannerDescription data-test-id="banner-description">Description</Card.BannerDescription>
                </Card.Banner>
            </Card.Root>
        </div>
    </RouterProvider>
);

export const StartTheBannerDescriptionAfterTheCheckbox = () => (
    <RouterProvider navigate={() => {}} useHref={(path) => path}>
        <div style={{ width: 280 }}>
            <Card.Root href="/page" onSelect={() => {}} selected={false} aria-label="Card">
                <Card.Banner data-test-id="banner" size="small">
                    <Card.BannerDescription data-test-id="banner-description">Description</Card.BannerDescription>
                </Card.Banner>
            </Card.Root>
        </div>
    </RouterProvider>
);

export const CoverTheWholeBannerWithTheDescriptionBackground = () => (
    <RouterProvider navigate={() => {}} useHref={(path) => path}>
        <Card.Root href="/page" onSelect={() => {}} selected={false} aria-label="Card">
            <Card.Banner data-test-id="banner">
                <Card.BannerDescription data-test-id="banner-description">Description</Card.BannerDescription>
            </Card.Banner>
        </Card.Root>
    </RouterProvider>
);

export const DesignCard = ({ selected }: { selected: boolean }) => (
    <RouterProvider navigate={() => {}} useHref={(path) => path}>
        <div style={{ width: 320 }}>
            <Card.Root
                data-test-id={CARD_TEST_ID}
                href="/page"
                onSelect={() => {}}
                selected={selected}
                aria-label="Card"
            >
                <Card.Banner>
                    <Card.BannerImage src={TRANSPARENT_GIF} />
                </Card.Banner>
                <Card.Badges>
                    <span data-test-id="badge">New</span>
                </Card.Badges>
                <Card.ThumbnailIcon>
                    <svg />
                </Card.ThumbnailIcon>
                <Card.Title>Card title</Card.Title>
                <Card.Description>Secondary text</Card.Description>
                <Card.Action>
                    <Card.ActionButton aria-label="Settings">
                        <svg width="16" height="16" />
                    </Card.ActionButton>
                </Card.Action>
            </Card.Root>
        </div>
    </RouterProvider>
);

export const PaintTheBannerDescriptionOnTheDimSurface = () => (
    <RouterProvider navigate={() => {}} useHref={(path) => path}>
        <Card.Root href="/page" aria-label="Card">
            <Card.Banner>
                <Card.BannerDescription data-test-id="banner-description">Description</Card.BannerDescription>
            </Card.Banner>
        </Card.Root>
    </RouterProvider>
);

export const ActionsCard = ({
    actionsVisibility,
    selected = false,
}: {
    actionsVisibility: 'always' | 'hover';
    selected?: boolean;
}) => (
    <RouterProvider navigate={() => {}} useHref={(path) => path}>
        <div style={{ width: 280 }}>
            <Card.Root
                data-test-id={CARD_TEST_ID}
                href="/page"
                onSelect={() => {}}
                selected={selected}
                aria-label="Card"
                actionsVisibility={actionsVisibility}
            >
                <Card.Title>{LONG_TITLE}</Card.Title>
                <Card.Action>
                    <Card.ActionButton aria-label="Settings">
                        <svg width="16" height="16" />
                    </Card.ActionButton>
                </Card.Action>
                <Card.Action>
                    <Dropdown.Root>
                        <Dropdown.Trigger>
                            <Card.ActionButton aria-label="More actions">
                                <svg width="16" height="16" />
                            </Card.ActionButton>
                        </Dropdown.Trigger>
                        <Dropdown.Content>
                            <Dropdown.Item onSelect={() => {}}>Edit</Dropdown.Item>
                        </Dropdown.Content>
                    </Dropdown.Root>
                </Card.Action>
            </Card.Root>
        </div>
    </RouterProvider>
);

export const RevealHoverOnlyActionsWhenTheyGetKeyboard = () => (
    <Card.Root data-test-id={CARD_TEST_ID} actionsVisibility="hover">
        <Card.Title>{LONG_TITLE}</Card.Title>
        <Card.Action>
            <Card.ActionButton aria-label="Settings">
                <svg width="16" height="16" />
            </Card.ActionButton>
        </Card.Action>
    </Card.Root>
);

export const FolderCard = ({ color, dropTarget = false }: { color?: string; dropTarget?: boolean }) => (
    <RouterProvider navigate={() => {}} useHref={(path) => path}>
        <div style={{ width: 320 }}>
            <Card.Root data-test-id={CARD_TEST_ID} href="/page" aria-label="Folder" dropTarget={dropTarget}>
                <Card.Banner>
                    <Card.BannerIcon data-test-id="banner-icon">
                        <IconFolderFilled color={color} />
                    </Card.BannerIcon>
                </Card.Banner>
                <Card.ThumbnailIcon data-test-id="thumbnail-icon">
                    <IconFolderFilled color={color} />
                </Card.ThumbnailIcon>
                <Card.Title>Folder</Card.Title>
            </Card.Root>
        </div>
    </RouterProvider>
);

export const VideoCard = () => (
    <RouterProvider navigate={() => {}} useHref={(path) => path}>
        <div style={{ width: 320 }}>
            <Card.Root data-test-id={CARD_TEST_ID} href="/page" aria-label="Card">
                <Card.Banner>
                    <Card.BannerImage
                        data-test-id="banner-image"
                        src={TRANSPARENT_GIF}
                        backgroundColor="rgb(29, 58, 95)"
                    />
                    <Card.BannerIcon data-test-id="overlay-icon" variant="overlay">
                        <svg />
                    </Card.BannerIcon>
                </Card.Banner>
                <Card.Title>Card title</Card.Title>
            </Card.Root>
        </div>
    </RouterProvider>
);

export const MirrorTheCheckboxBadgesAndActions = () => <div dir="rtl">{designCard(false)}</div>;

export const CenterTheCheckboxOverTheThumbnail = () => (
    <RouterProvider navigate={() => {}} useHref={(path) => path}>
        <div style={{ width: 320 }}>
            <Card.Root data-test-id={CARD_TEST_ID} href="/page" onSelect={() => {}} aria-label="Card">
                <Card.ThumbnailIcon>
                    <svg />
                </Card.ThumbnailIcon>
                <Card.Title>Card title</Card.Title>
            </Card.Root>
        </div>
    </RouterProvider>
);
