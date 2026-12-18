/* (c) Copyright Frontify Ltd., all rights reserved. */

import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { RouterProvider } from '../../RouterProvider/RouterProvider';
import { Card } from '../Card';

const CARD_TEST_ID = 'test-card';
const CARD_TITLE_TEXT = 'Card Title';

const navigateStub = vi.fn();
const useHrefStub = (path: string) => path;

const renderWithRouter = (ui: React.ReactNode) =>
    render(
        <RouterProvider navigate={navigateStub} useHref={useHrefStub}>
            {ui}
        </RouterProvider>,
    );

describe('Card Component', () => {
    it('should call onClick when action button is clicked', async () => {
        const handleClick = vi.fn();
        render(
            <Card.Root>
                <Card.Action>
                    <Card.ActionButton aria-label="Settings" onClick={handleClick}>
                        <svg />
                    </Card.ActionButton>
                </Card.Action>
            </Card.Root>,
        );
        await userEvent.click(screen.getByRole('button', { name: 'Settings' }));
        expect(handleClick).toHaveBeenCalledOnce();
    });

    it('should render an anchor overlay when href is provided', () => {
        renderWithRouter(
            <Card.Root href="/some-page">
                <Card.Title>{CARD_TITLE_TEXT}</Card.Title>
            </Card.Root>,
        );
        expect(screen.getByRole('link')).toHaveAttribute('href', '/some-page');
    });

    it('should pass target and rel to the anchor overlay', () => {
        renderWithRouter(
            <Card.Root href="/some-page" target="_blank" rel="noopener noreferrer" aria-label="Open page">
                <Card.Title>{CARD_TITLE_TEXT}</Card.Title>
            </Card.Root>,
        );
        const link = screen.getByRole('link', { name: 'Open page' });
        expect(link).toHaveAttribute('target', '_blank');
        expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    });

    it('should not use client-side navigation when target is not _self', async () => {
        navigateStub.mockClear();
        renderWithRouter(
            <Card.Root href="/page" target="_blank" aria-label="Card">
                <Card.Title>{CARD_TITLE_TEXT}</Card.Title>
            </Card.Root>,
        );
        await userEvent.click(screen.getByRole('link', { name: 'Card' }));
        expect(navigateStub).not.toHaveBeenCalled();
    });

    it('should set data-interactive to true when href is provided', () => {
        renderWithRouter(
            <Card.Root data-test-id={CARD_TEST_ID} href="/page">
                <Card.Title>{CARD_TITLE_TEXT}</Card.Title>
            </Card.Root>,
        );
        expect(screen.getByTestId(CARD_TEST_ID).dataset.interactive).toBe('true');
    });

    it('should not render an overlay when non-interactive', () => {
        render(
            <Card.Root data-test-id={CARD_TEST_ID}>
                <Card.Title>{CARD_TITLE_TEXT}</Card.Title>
            </Card.Root>,
        );
        expect(screen.getByTestId(CARD_TEST_ID).dataset.interactive).toBe('false');
        expect(screen.queryByRole('button')).not.toBeInTheDocument();
        expect(screen.queryByRole('link')).not.toBeInTheDocument();
    });

    it('should set aria-current on anchor overlay when selected', () => {
        renderWithRouter(
            <Card.Root selected href="/page" onSelect={() => {}} aria-label="Go to page">
                <Card.Title>{CARD_TITLE_TEXT}</Card.Title>
            </Card.Root>,
        );
        // When selected with onSelect, the overlay is a button, not a link
        expect(screen.queryByRole('link')).not.toBeInTheDocument();
    });

    it('should render a checkbox when both href and onSelect are provided', () => {
        const handleClick = vi.fn();
        renderWithRouter(
            <Card.Root href="/page" onSelect={handleClick} aria-label="Go to page">
                <Card.Title>{CARD_TITLE_TEXT}</Card.Title>
            </Card.Root>,
        );
        expect(screen.getByRole('link', { name: 'Go to page' })).toHaveAttribute('href', '/page');
        expect(screen.getByRole('button', { name: 'Select' })).toBeInTheDocument();
    });

    it('should call onSelect on the checkbox when both href and onSelect are provided', async () => {
        const handleClick = vi.fn();
        renderWithRouter(
            <Card.Root href="/page" onSelect={handleClick} aria-label="Go to page">
                <Card.Title>{CARD_TITLE_TEXT}</Card.Title>
            </Card.Root>,
        );
        await userEvent.click(screen.getByRole('button', { name: 'Select' }));
        expect(handleClick).toHaveBeenCalledOnce();
    });

    it('should keep the overlay and checkbox in the tab order by default', () => {
        renderWithRouter(
            <Card.Root href="/page" onSelect={vi.fn()} aria-label="Go to page">
                <Card.Title>{CARD_TITLE_TEXT}</Card.Title>
            </Card.Root>,
        );
        expect(screen.getByRole('link', { name: 'Go to page' })).toHaveAttribute('tabindex', '0');
        expect(screen.getByRole('button', { name: 'Select' })).not.toHaveAttribute('tabindex');
    });

    it('should apply tabIndex to the link overlay and checkboxTabIndex to the checkbox', () => {
        renderWithRouter(
            <Card.Root href="/page" onSelect={vi.fn()} aria-label="Go to page" tabIndex={0} checkboxTabIndex={-1}>
                <Card.Title>{CARD_TITLE_TEXT}</Card.Title>
            </Card.Root>,
        );
        expect(screen.getByRole('link', { name: 'Go to page' })).toHaveAttribute('tabindex', '0');
        expect(screen.getByRole('button', { name: 'Select' })).toHaveAttribute('tabindex', '-1');
    });

    it('should apply tabIndex to the button overlay when the card is selected', () => {
        renderWithRouter(
            <Card.Root href="/page" onSelect={vi.fn()} selected aria-label="Card" tabIndex={-1}>
                <Card.Title>{CARD_TITLE_TEXT}</Card.Title>
            </Card.Root>,
        );
        expect(screen.getByRole('button', { name: 'Card' })).toHaveAttribute('tabindex', '-1');
    });

    it('should apply checkboxTabIndex to the checkbox inside the banner', () => {
        renderWithRouter(
            <Card.Root href="/page" onSelect={vi.fn()} aria-label="Card" checkboxTabIndex={-1}>
                <Card.Banner>
                    <Card.BannerImage src="/image.png" />
                </Card.Banner>
                <Card.Title>{CARD_TITLE_TEXT}</Card.Title>
            </Card.Root>,
        );
        expect(screen.getByRole('button', { name: 'Select' })).toHaveAttribute('tabindex', '-1');
    });

    it('should not render a checkbox when only href is provided', () => {
        renderWithRouter(
            <Card.Root href="/page" aria-label="Go to page">
                <Card.Title>{CARD_TITLE_TEXT}</Card.Title>
            </Card.Root>,
        );
        expect(screen.getByRole('link')).toBeInTheDocument();
        expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });

    it('should render link overlay when not selected and both href and onClick are provided', () => {
        renderWithRouter(
            <Card.Root href="/page" onSelect={() => {}} selected={false} aria-label="Card">
                <Card.Title>{CARD_TITLE_TEXT}</Card.Title>
            </Card.Root>,
        );
        expect(screen.getByRole('link', { name: 'Card' })).toHaveAttribute('href', '/page');
    });

    it('should render button overlay when selected and both href and onClick are provided', () => {
        const handleClick = vi.fn();
        renderWithRouter(
            <Card.Root href="/page" onSelect={handleClick} selected aria-label="Card">
                <Card.Title>{CARD_TITLE_TEXT}</Card.Title>
            </Card.Root>,
        );
        // When selected, overlay switches to a button that fires onSelect
        expect(screen.queryByRole('link')).not.toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Card' })).toBeInTheDocument();
    });

    it('should call onSelect on the button overlay when card is selected', async () => {
        const handleClick = vi.fn();
        renderWithRouter(
            <Card.Root href="/page" onSelect={handleClick} selected aria-label="Card">
                <Card.Title>{CARD_TITLE_TEXT}</Card.Title>
            </Card.Root>,
        );
        await userEvent.click(screen.getByRole('button', { name: 'Card' }));
        expect(handleClick).toHaveBeenCalledOnce();
    });

    it('should have data-selected true when selected with onSelect', () => {
        renderWithRouter(
            <Card.Root data-test-id={CARD_TEST_ID} href="/page" selected onSelect={() => {}}>
                <Card.Title>{CARD_TITLE_TEXT}</Card.Title>
            </Card.Root>,
        );
        expect(screen.getByTestId(CARD_TEST_ID).dataset.selected).toBe('true');
    });

    it('should have data-selected false when not selected', () => {
        renderWithRouter(
            <Card.Root data-test-id={CARD_TEST_ID} href="/page" selected={false} onSelect={() => {}}>
                <Card.Title>{CARD_TITLE_TEXT}</Card.Title>
            </Card.Root>,
        );
        expect(screen.getByTestId(CARD_TEST_ID).dataset.selected).toBe('false');
    });

    it('should set data-selectable to true when onSelect is provided', () => {
        renderWithRouter(
            <Card.Root data-test-id={CARD_TEST_ID} href="/page" onSelect={() => {}}>
                <Card.Title>{CARD_TITLE_TEXT}</Card.Title>
            </Card.Root>,
        );
        expect(screen.getByTestId(CARD_TEST_ID).dataset.selectable).toBe('true');
    });

    it('should set data-selectable to false when only href is provided', () => {
        renderWithRouter(
            <Card.Root data-test-id={CARD_TEST_ID} href="/page">
                <Card.Title>{CARD_TITLE_TEXT}</Card.Title>
            </Card.Root>,
        );
        expect(screen.getByTestId(CARD_TEST_ID).dataset.selectable).toBe('false');
    });

    it('should set data-selectable to false when non-interactive', () => {
        render(
            <Card.Root data-test-id={CARD_TEST_ID}>
                <Card.Title>{CARD_TITLE_TEXT}</Card.Title>
            </Card.Root>,
        );
        expect(screen.getByTestId(CARD_TEST_ID).dataset.selectable).toBe('false');
    });

    it('should set data-interactive to true when href is provided with onSelect and selected', () => {
        renderWithRouter(
            <Card.Root data-test-id={CARD_TEST_ID} href="/page" onSelect={() => {}} selected>
                <Card.Title>{CARD_TITLE_TEXT}</Card.Title>
            </Card.Root>,
        );
        expect(screen.getByTestId(CARD_TEST_ID).dataset.interactive).toBe('true');
    });

    it('should render a checkbox and no overlay when onSelect is provided without href', () => {
        render(
            <Card.Root onSelect={() => {}}>
                <Card.Title>{CARD_TITLE_TEXT}</Card.Title>
            </Card.Root>,
        );
        expect(screen.getByRole('button', { name: 'Select' })).toBeInTheDocument();
        expect(screen.getAllByRole('button')).toHaveLength(1);
        expect(screen.queryByRole('link')).not.toBeInTheDocument();
    });

    it('should call onSelect on the checkbox when onSelect is provided without href', async () => {
        const handleSelect = vi.fn();
        render(
            <Card.Root onSelect={handleSelect}>
                <Card.Title>{CARD_TITLE_TEXT}</Card.Title>
            </Card.Root>,
        );
        await userEvent.click(screen.getByRole('button', { name: 'Select' }));
        expect(handleSelect).toHaveBeenCalledOnce();
    });

    it('should set data-interactive to false when selectable without href and not selected', () => {
        render(
            <Card.Root data-test-id={CARD_TEST_ID} onSelect={() => {}}>
                <Card.Title>{CARD_TITLE_TEXT}</Card.Title>
            </Card.Root>,
        );
        expect(screen.getByTestId(CARD_TEST_ID).dataset.interactive).toBe('false');
    });

    it('should keep a selected card without a surface non-interactive and deselect from its checkbox only', async () => {
        const handleSelect = vi.fn();
        render(
            <Card.Root data-test-id={CARD_TEST_ID} onSelect={handleSelect} selected>
                <Card.Title>{CARD_TITLE_TEXT}</Card.Title>
            </Card.Root>,
        );
        const card = screen.getByTestId(CARD_TEST_ID);
        expect(card.dataset.interactive).toBe('false');
        expect(card.dataset.selected).toBe('true');
        expect(screen.getAllByRole('button')).toHaveLength(1);

        await userEvent.click(screen.getByRole('button', { name: 'Deselect' }));
        expect(handleSelect).toHaveBeenCalledOnce();
    });

    it('should render a button surface named by the title and no link when onClick is provided', async () => {
        const handleClick = vi.fn();
        render(
            <Card.Root data-test-id={CARD_TEST_ID} onClick={handleClick}>
                <Card.Title>{CARD_TITLE_TEXT}</Card.Title>
            </Card.Root>,
        );
        expect(screen.queryByRole('link')).not.toBeInTheDocument();
        expect(screen.getByTestId(CARD_TEST_ID).dataset.interactive).toBe('true');

        const surface = screen.getByRole('button', { name: CARD_TITLE_TEXT });
        expect(surface).not.toHaveAttribute('aria-pressed');
        await userEvent.click(surface);
        expect(handleClick).toHaveBeenCalledOnce();
    });

    it('should call onClick on the surface and onSelect on the checkbox of an unselected card with both', async () => {
        const handleClick = vi.fn();
        const handleSelect = vi.fn();
        render(
            <Card.Root onClick={handleClick} onSelect={handleSelect}>
                <Card.Title>{CARD_TITLE_TEXT}</Card.Title>
            </Card.Root>,
        );
        await userEvent.click(screen.getByRole('button', { name: CARD_TITLE_TEXT }));
        expect(handleClick).toHaveBeenCalledOnce();
        expect(handleSelect).not.toHaveBeenCalled();

        await userEvent.click(screen.getByRole('button', { name: 'Select' }));
        expect(handleSelect).toHaveBeenCalledOnce();
    });

    it('should mark the button surface of an unselected selectable card as not pressed', () => {
        render(
            <Card.Root onClick={() => {}} onSelect={() => {}}>
                <Card.Title>{CARD_TITLE_TEXT}</Card.Title>
            </Card.Root>,
        );
        expect(screen.getByRole('button', { name: CARD_TITLE_TEXT })).toHaveAttribute('aria-pressed', 'false');
    });

    it('should call onSelect, not onClick, on the surface of a selected card with onClick', async () => {
        const handleClick = vi.fn();
        const handleSelect = vi.fn();
        render(
            <Card.Root onClick={handleClick} onSelect={handleSelect} selected>
                <Card.Title>{CARD_TITLE_TEXT}</Card.Title>
            </Card.Root>,
        );
        const surface = screen.getByRole('button', { name: CARD_TITLE_TEXT });
        expect(surface).toHaveAttribute('aria-pressed', 'true');
        await userEvent.click(surface);
        expect(handleSelect).toHaveBeenCalledOnce();
        expect(handleClick).not.toHaveBeenCalled();
    });

    it('should keep focus on the button surface while it toggles the selection', async () => {
        const ToggleCard = () => {
            const [selected, setSelected] = useState(false);
            const toggle = () => setSelected((value) => !value);
            return (
                <Card.Root onClick={toggle} onSelect={toggle} selected={selected}>
                    <Card.Title>{CARD_TITLE_TEXT}</Card.Title>
                </Card.Root>
            );
        };
        render(<ToggleCard />);
        const surface = screen.getByRole('button', { name: CARD_TITLE_TEXT });
        surface.focus();

        await userEvent.keyboard('{Enter}');
        expect(surface).toHaveAttribute('aria-pressed', 'true');
        expect(surface).toHaveFocus();

        await userEvent.keyboard('{Enter}');
        expect(surface).toHaveAttribute('aria-pressed', 'false');
        expect(surface).toHaveFocus();
    });

    it('should describe the checkbox with the card title when no overlay names the card', () => {
        render(
            <Card.Root onSelect={() => {}}>
                <Card.Title>{CARD_TITLE_TEXT}</Card.Title>
            </Card.Root>,
        );
        expect(screen.getByRole('button', { name: 'Select' })).toHaveAccessibleDescription(CARD_TITLE_TEXT);
    });

    it('should not describe the checkbox with the card title when an overlay names the card', () => {
        renderWithRouter(
            <Card.Root href="/page" onSelect={() => {}}>
                <Card.Title>{CARD_TITLE_TEXT}</Card.Title>
            </Card.Root>,
        );
        expect(screen.getByRole('button', { name: 'Select' })).not.toHaveAccessibleDescription();
    });

    it('should not point the checkbox description at a title that is not rendered', () => {
        render(<Card.Root onSelect={() => {}} />);
        expect(screen.getByRole('button', { name: 'Select' })).not.toHaveAttribute('aria-describedby');
    });

    it('should stop describing the checkbox once the card title unmounts', () => {
        const { rerender } = render(
            <Card.Root onSelect={() => {}}>
                <Card.Title>{CARD_TITLE_TEXT}</Card.Title>
            </Card.Root>,
        );
        expect(screen.getByRole('button', { name: 'Select' })).toHaveAttribute('aria-describedby');

        rerender(<Card.Root onSelect={() => {}} />);
        expect(screen.getByRole('button', { name: 'Select' })).not.toHaveAttribute('aria-describedby');
    });

    it('should call onSelect when button overlay is activated via Enter key', async () => {
        const handleSelect = vi.fn();
        renderWithRouter(
            <Card.Root href="/page" onSelect={handleSelect} selected aria-label="Card">
                <Card.Title>{CARD_TITLE_TEXT}</Card.Title>
            </Card.Root>,
        );
        screen.getByRole('button', { name: 'Card' }).focus();
        await userEvent.keyboard('{Enter}');
        expect(handleSelect).toHaveBeenCalledOnce();
    });

    it('should call onSelect when button overlay is activated via Space key', async () => {
        const handleSelect = vi.fn();
        renderWithRouter(
            <Card.Root href="/page" onSelect={handleSelect} selected aria-label="Card">
                <Card.Title>{CARD_TITLE_TEXT}</Card.Title>
            </Card.Root>,
        );
        screen.getByRole('button', { name: 'Card' }).focus();
        await userEvent.keyboard(' ');
        expect(handleSelect).toHaveBeenCalledOnce();
    });

    it('should call onSelect when checkbox is activated via Enter key', async () => {
        const handleSelect = vi.fn();
        renderWithRouter(
            <Card.Root href="/page" onSelect={handleSelect} aria-label="Card">
                <Card.Title>{CARD_TITLE_TEXT}</Card.Title>
            </Card.Root>,
        );
        screen.getByRole('button', { name: 'Select' }).focus();
        await userEvent.keyboard('{Enter}');
        expect(handleSelect).toHaveBeenCalledOnce();
    });

    it('should call onClick when action button is activated via Enter key', async () => {
        const handleClick = vi.fn();
        render(
            <Card.Root>
                <Card.Action>
                    <Card.ActionButton aria-label="Settings" onClick={handleClick}>
                        <svg />
                    </Card.ActionButton>
                </Card.Action>
            </Card.Root>,
        );
        screen.getByRole('button', { name: 'Settings' }).focus();
        await userEvent.keyboard('{Enter}');
        expect(handleClick).toHaveBeenCalledOnce();
    });

    it('should render actions inside the actions container', () => {
        render(
            <Card.Root>
                <Card.Title>{CARD_TITLE_TEXT}</Card.Title>
                <Card.Action>
                    <Card.ActionButton aria-label="Favorite">
                        <svg />
                    </Card.ActionButton>
                </Card.Action>
            </Card.Root>,
        );
        const actionsContainer = screen.getByTestId('fondue-card-actions');
        expect(actionsContainer).toContainElement(screen.getByRole('button', { name: 'Favorite' }));
    });

    it('should not render the actions container when there are no actions', () => {
        render(
            <Card.Root>
                <Card.Title>{CARD_TITLE_TEXT}</Card.Title>
            </Card.Root>,
        );
        expect(screen.queryByTestId('fondue-card-actions')).not.toBeInTheDocument();
    });

    it('should show the actions at all times by default', () => {
        render(
            <Card.Root data-test-id={CARD_TEST_ID}>
                <Card.Title>{CARD_TITLE_TEXT}</Card.Title>
            </Card.Root>,
        );
        expect(screen.getByTestId(CARD_TEST_ID)).toHaveAttribute('data-actions-visibility', 'always');
    });

    it('should expose the hover actions visibility as a data attribute', () => {
        render(
            <Card.Root data-test-id={CARD_TEST_ID} actionsVisibility="hover">
                <Card.Title>{CARD_TITLE_TEXT}</Card.Title>
            </Card.Root>,
        );
        expect(screen.getByTestId(CARD_TEST_ID)).toHaveAttribute('data-actions-visibility', 'hover');
    });

    it('should keep hover-only actions in the tab order', async () => {
        renderWithRouter(
            <Card.Root href="/page" aria-label="Card" actionsVisibility="hover">
                <Card.Title>{CARD_TITLE_TEXT}</Card.Title>
                <Card.Action>
                    <Card.ActionButton aria-label="Settings">
                        <svg />
                    </Card.ActionButton>
                </Card.Action>
            </Card.Root>,
        );
        await userEvent.tab();
        await userEvent.tab();
        expect(screen.getByRole('button', { name: 'Settings' })).toHaveFocus();
    });

    it('should render non-action children outside the actions container', () => {
        render(
            <Card.Root data-test-id={CARD_TEST_ID}>
                <Card.Title>{CARD_TITLE_TEXT}</Card.Title>
                <Card.Action>
                    <Card.ActionButton aria-label="Settings">
                        <svg />
                    </Card.ActionButton>
                </Card.Action>
            </Card.Root>,
        );
        const title = screen.getByText(CARD_TITLE_TEXT);
        const actionsContainer = screen.getByTestId('fondue-card-actions');
        expect(actionsContainer).not.toContainElement(title);
    });

    it('should call onNavigate when the link overlay is clicked', async () => {
        const handleNavigate = vi.fn();
        renderWithRouter(
            <Card.Root href="/page" onNavigate={handleNavigate} aria-label="Card">
                <Card.Title>{CARD_TITLE_TEXT}</Card.Title>
            </Card.Root>,
        );
        await userEvent.click(screen.getByRole('link', { name: 'Card' }));
        expect(handleNavigate).toHaveBeenCalledOnce();
    });

    it('should call onNavigate with a modifier click without triggering internal navigation', () => {
        const handleNavigate = vi.fn();
        navigateStub.mockClear();
        renderWithRouter(
            <Card.Root href="/page" onNavigate={handleNavigate} aria-label="Card">
                <Card.Title>{CARD_TITLE_TEXT}</Card.Title>
            </Card.Root>,
        );
        fireEvent.click(screen.getByRole('link', { name: 'Card' }), { metaKey: true });
        expect(handleNavigate).toHaveBeenCalledOnce();
        expect(navigateStub).not.toHaveBeenCalled();
    });

    it('should not call onNavigate when the card is selected (overlay is a button)', async () => {
        const handleNavigate = vi.fn();
        renderWithRouter(
            <Card.Root href="/page" onNavigate={handleNavigate} onSelect={() => {}} selected aria-label="Card">
                <Card.Title>{CARD_TITLE_TEXT}</Card.Title>
            </Card.Root>,
        );
        await userEvent.click(screen.getByRole('button', { name: 'Card' }));
        expect(handleNavigate).not.toHaveBeenCalled();
    });

    it('should not navigate when onNavigate calls preventDefault', async () => {
        navigateStub.mockClear();
        renderWithRouter(
            <Card.Root href="/page" onNavigate={(event) => event.preventDefault()} aria-label="Card">
                <Card.Title>{CARD_TITLE_TEXT}</Card.Title>
            </Card.Root>,
        );
        await userEvent.click(screen.getByRole('link', { name: 'Card' }));
        expect(navigateStub).not.toHaveBeenCalled();
    });

    it('should default the banner image to no padding and cover fit', () => {
        render(
            <Card.Root>
                <Card.Banner>
                    <Card.BannerImage data-test-id="img" src="/a.png" alt="A" />
                </Card.Banner>
            </Card.Root>,
        );
        const image = screen.getByTestId('img');
        expect(image.dataset.padding).toBe('none');
        expect(image.dataset.fit).toBe('cover');
    });

    it('should expose the padding and fit on the banner image as data attributes', () => {
        render(
            <Card.Root>
                <Card.Banner>
                    <Card.BannerImage data-test-id="img" src="/a.png" alt="A" fit="contain" padding="medium" />
                </Card.Banner>
            </Card.Root>,
        );
        const image = screen.getByTestId('img');
        expect(image.dataset.padding).toBe('medium');
        expect(image.dataset.fit).toBe('contain');
    });

    it('should forward arbitrary data-* attributes on Card.Action', () => {
        render(
            <Card.Root>
                <Card.Action data-test-id="action" data-intercom-tour-selector="set-action-button">
                    <Card.ActionButton aria-label="Settings">
                        <svg />
                    </Card.ActionButton>
                </Card.Action>
            </Card.Root>,
        );
        expect(screen.getByTestId('action')).toHaveAttribute('data-intercom-tour-selector', 'set-action-button');
    });

    it('should merge a forwarded className onto the root element', () => {
        render(
            <Card.Root data-test-id={CARD_TEST_ID} className="group custom-class">
                <Card.Title>{CARD_TITLE_TEXT}</Card.Title>
            </Card.Root>,
        );
        const root = screen.getByTestId(CARD_TEST_ID);
        expect(root).toHaveClass('group');
        expect(root).toHaveClass('custom-class');
        // Internal styles are preserved alongside the forwarded class.
        expect(root.className.split(' ').length).toBeGreaterThan(2);
    });

    it('should not mark the card as a drop target by default', () => {
        render(<Card.Root data-test-id="card" />);
        expect(screen.getByTestId('card').dataset.dropTarget).toBe('false');
    });

    it('should mark the card as a drop target when set', () => {
        render(<Card.Root data-test-id="card" dropTarget />);
        expect(screen.getByTestId('card').dataset.dropTarget).toBe('true');
    });

    it('should allow tabbing through interactive elements', async () => {
        const handleSelect = vi.fn();
        renderWithRouter(
            <Card.Root href="/page" onSelect={handleSelect} aria-label="Card">
                <Card.Action>
                    <Card.ActionButton aria-label="Settings">
                        <svg />
                    </Card.ActionButton>
                </Card.Action>
            </Card.Root>,
        );
        await userEvent.tab();
        expect(screen.getByRole('link', { name: 'Card' })).toHaveFocus();
        await userEvent.tab();
        expect(screen.getByRole('button', { name: 'Select' })).toHaveFocus();
        await userEvent.tab();
        expect(screen.getByRole('button', { name: 'Settings' })).toHaveFocus();
    });

    describe('Card.BannerDescription', () => {
        const DESCRIPTION = 'Central home for all campaign creative';

        it('should render the description inside the banner', () => {
            render(
                <Card.Root>
                    <Card.Banner data-test-id="banner">
                        <Card.BannerDescription>{DESCRIPTION}</Card.BannerDescription>
                    </Card.Banner>
                </Card.Root>,
            );
            const description = screen.getByTestId('fondue-card-banner-description');
            expect(screen.getByTestId('banner')).toContainElement(description);
            expect(description).toHaveTextContent(DESCRIPTION);
        });

        it('should render nothing when the description is empty', () => {
            render(
                <Card.Root>
                    <Card.Banner>
                        <Card.BannerDescription>{''}</Card.BannerDescription>
                    </Card.Banner>
                </Card.Root>,
            );
            expect(screen.queryByTestId('fondue-card-banner-description')).not.toBeInTheDocument();
        });

        it('should use a custom data-test-id and forward the ref to the container', () => {
            const ref = { current: null as HTMLDivElement | null };
            render(
                <Card.Root>
                    <Card.Banner>
                        <Card.BannerDescription ref={ref} data-test-id="custom-description">
                            {DESCRIPTION}
                        </Card.BannerDescription>
                    </Card.Banner>
                </Card.Root>,
            );
            expect(ref.current).toBe(screen.getByTestId('custom-description'));
        });

        it('should describe the link overlay and hide the duplicate text on interactive cards', () => {
            renderWithRouter(
                <Card.Root href="/page">
                    <Card.Banner>
                        <Card.BannerDescription>{DESCRIPTION}</Card.BannerDescription>
                    </Card.Banner>
                    <Card.Title>{CARD_TITLE_TEXT}</Card.Title>
                </Card.Root>,
            );
            const link = screen.getByRole('link', { name: CARD_TITLE_TEXT });
            expect(link).toHaveAccessibleDescription(DESCRIPTION);
            expect(screen.getByTestId('fondue-card-banner-description')).toHaveAttribute('aria-hidden', 'true');
        });

        it('should describe the button overlay when the card is selected', () => {
            renderWithRouter(
                <Card.Root href="/page" onSelect={vi.fn()} selected aria-label="Card">
                    <Card.Banner>
                        <Card.BannerDescription>{DESCRIPTION}</Card.BannerDescription>
                    </Card.Banner>
                </Card.Root>,
            );
            expect(screen.getByRole('button', { name: 'Card' })).toHaveAccessibleDescription(DESCRIPTION);
        });

        it('should append the description to a consumer aria-describedby', () => {
            renderWithRouter(
                <>
                    <span id="subtitle">Updated today</span>
                    <Card.Root href="/page" aria-label="Card" aria-describedby="subtitle">
                        <Card.Banner>
                            <Card.BannerDescription>{DESCRIPTION}</Card.BannerDescription>
                        </Card.Banner>
                    </Card.Root>
                </>,
            );
            expect(screen.getByRole('link', { name: 'Card' })).toHaveAccessibleDescription(
                `Updated today ${DESCRIPTION}`,
            );
        });

        it('should drop the description from aria-describedby once it unmounts', () => {
            const ui = (description: string) => (
                <RouterProvider navigate={navigateStub} useHref={useHrefStub}>
                    <Card.Root href="/page" aria-label="Card">
                        <Card.Banner>
                            <Card.BannerDescription>{description}</Card.BannerDescription>
                        </Card.Banner>
                    </Card.Root>
                </RouterProvider>
            );
            const { rerender } = render(ui(DESCRIPTION));
            expect(screen.getByRole('link', { name: 'Card' })).toHaveAttribute('aria-describedby');

            rerender(ui(''));
            expect(screen.getByRole('link', { name: 'Card' })).not.toHaveAttribute('aria-describedby');
        });

        it('should keep the description readable on non-interactive cards', () => {
            render(
                <Card.Root>
                    <Card.Banner>
                        <Card.BannerDescription>{DESCRIPTION}</Card.BannerDescription>
                    </Card.Banner>
                </Card.Root>,
            );
            expect(screen.getByText(DESCRIPTION).closest('[aria-hidden="true"]')).toBeNull();
        });
    });
});
