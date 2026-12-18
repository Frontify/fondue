/* (c) Copyright Frontify Ltd., all rights reserved. */

import { Select } from '@frontify/fondue-components';
import { type ReactNode } from 'react';

import { type EditorControlApi, PARAGRAPH, type RteSelectionSnapshot } from '#/core';
import { useTranslate } from '#/ui/translation';

import { findPreset, isTextStyle, labelOf, type TextStyleOption } from '../helpers/presets';

import styles from './textStyleSelect.module.scss';

type TextStyleSelectProps = {
    selection: RteSelectionSnapshot;
    api: EditorControlApi;
    options: readonly TextStyleOption[];
    label: string;
};

type SetTypeArguments = { type: string; value?: { style: string } };

const setTypeArgumentsOf = (option: string): SetTypeArguments => {
    if (option === PARAGRAPH) {
        return { type: PARAGRAPH };
    }

    return { type: 'textStyle', value: { style: option } };
};

const canChoose = (api: EditorControlApi, option: TextStyleOption): boolean => {
    const { type, value } = setTypeArgumentsOf(option);

    return api.blocks.canSetType(type, value);
};

/** The option the dropdown shows as chosen; null for a block that is no paragraph or text style, so none is. */
const currentOptionOf = (
    block: RteSelectionSnapshot['block'],
    options: readonly TextStyleOption[],
): TextStyleOption | null => {
    if (isTextStyle(block)) {
        if (options.includes(block.style)) {
            return block.style;
        }

        // A stored style this editor does not offer still renders, but the dropdown shows it as a paragraph.
        return PARAGRAPH;
    }

    if (block?.type === PARAGRAPH) {
        return PARAGRAPH;
    }

    return null;
};

/** The style dropdown, controlled by the document: its value is derived from the selection on every render. */
export const TextStyleSelect = ({ selection, api, options, label }: TextStyleSelectProps): ReactNode => {
    const translate = useTranslate();
    const current = currentOptionOf(selection.block, options);

    const handleSelect = (selected: string | null): void => {
        if (selected === null) {
            return;
        }

        const { type, value } = setTypeArgumentsOf(selected);
        api.blocks.setType(type, value);
        // The menu returns focus to its trigger as it closes, which would undo the focus setType restored.
        requestAnimationFrame(() => api.focus());
    };

    const choosableOptions = options.filter((option) => option === current || canChoose(api, option));

    return (
        // A Select fills its container, which in the toolbar's flex row is the whole width.
        <div className={styles.control}>
            <Select value={current} onSelect={handleSelect} size="small" placeholder={label} aria-label={label}>
                {choosableOptions.map((option) => (
                    // Rows preview their style; the trigger keeps the plain label so the toolbar height stays fixed.
                    <Select.Item key={option} value={option} label={translate(labelOf(option))}>
                        <span className={styles.preview}>
                            <span className={findPreset(option)?.className}>{translate(labelOf(option))}</span>
                        </span>
                    </Select.Item>
                ))}
            </Select>
        </div>
    );
};
