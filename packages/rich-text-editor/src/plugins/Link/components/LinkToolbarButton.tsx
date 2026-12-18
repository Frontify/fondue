/* (c) Copyright Frontify Ltd., all rights reserved. */

import { Flyout } from '@frontify/fondue-components';
import { IconLink } from '@frontify/fondue-icons';
import { type ReactNode, useEffect, useId, useRef, useState } from 'react';

import { type ToolbarItemProps } from '#/core';
import { ToolbarButton } from '#/ui/ToolbarButton/ToolbarButton';
import { TOOLBAR_ICON_SIZE } from '#/ui/toolbarIconSize';
import { useTranslate } from '#/ui/translation';

import { PREVENT_CLOSE_AUTO_FOCUS } from '../../shared/helpers/preventCloseAutoFocus';
import { type LinkSearch } from '../helpers/destination';
import { registerNewLinkForm } from '../helpers/newLinkForms';
import { type LinkAppearance, type LinkValue } from '../helpers/value';

import { LinkTargetForm } from './LinkTargetForm';

type NewLinkAction = { kind: 'toggle'; value: LinkValue } | { kind: 'insert'; text: string; value: LinkValue };

type NewLinkActionOptions = {
    selection: ToolbarItemProps['selection'];
    value: LinkValue;
    text: string;
};

const decideNewLinkAction = ({ selection, value, text }: NewLinkActionOptions): NewLinkAction => {
    if (text === selection.text && !selection.isCollapsed) {
        // Formatting inside the selection survives.
        return { kind: 'toggle', value };
    }
    if (text === '') {
        return { kind: 'insert', text: value.href, value };
    }
    return { kind: 'insert', text, value };
};

type LinkToolbarButtonProps = ToolbarItemProps & { search?: LinkSearch; appearances?: readonly LinkAppearance[] };

/**
 * The toolbar entry point. On a link it opens the link's own editor; on selected
 * text or at a caret it opens a form of its own, and the text becomes a link, or
 * the typed text goes in linked, only on save, so the document never holds a link
 * without a target.
 */
export const LinkToolbarButton = ({
    api,
    selectedNode,
    selection,
    toggle,
    openEditor,
    shortcut,
    search,
    appearances,
}: LinkToolbarButtonProps): ReactNode => {
    const translate = useTranslate();
    const inLink = selectedNode !== null;
    const [creating, setCreating] = useState(false);
    const titleId = useId();
    const initialFocusRef = useRef<HTMLInputElement>(null);

    useEffect(() => registerNewLinkForm(api, () => setCreating(true)), [api]);

    const finish = (): void => {
        api.focus();
        setCreating(false);
    };

    return (
        <Flyout.Root
            open={creating}
            onOpenChange={(open) => {
                if (!open) {
                    setCreating(false);
                } else if (inLink) {
                    openEditor();
                } else {
                    setCreating(true);
                }
            }}
        >
            <Flyout.Trigger>
                <ToolbarButton
                    title={inLink ? translate('RichTextEditor_linkEdit') : translate('RichTextEditor_linkAdd')}
                    shortcut={shortcut}
                    active={inLink}
                >
                    <IconLink size={TOOLBAR_ICON_SIZE} />
                </ToolbarButton>
            </Flyout.Trigger>
            <Flyout.Content
                {...PREVENT_CLOSE_AUTO_FOCUS}
                side="bottom"
                align="start"
                aria-labelledby={titleId}
                onEscapeKeyDown={finish}
                onOpenAutoFocus={(event) => {
                    event.preventDefault();
                    initialFocusRef.current?.focus();
                }}
            >
                <Flyout.Header>
                    <span id={titleId}>{translate('RichTextEditor_linkAdd')}</span>
                </Flyout.Header>
                <Flyout.Body>
                    <LinkTargetForm
                        initial={{ href: '' }}
                        initialFocusRef={initialFocusRef}
                        kind="create"
                        text={selection.text}
                        search={search}
                        appearances={appearances}
                        onSave={(value, text) => {
                            const action = decideNewLinkAction({ selection, value, text });
                            switch (action.kind) {
                                case 'toggle':
                                    toggle(action.value);
                                    break;
                                case 'insert':
                                    api.insertText(action.text, { link: action.value });
                                    break;
                            }
                            finish();
                        }}
                        onCancel={finish}
                    />
                </Flyout.Body>
            </Flyout.Content>
        </Flyout.Root>
    );
};
