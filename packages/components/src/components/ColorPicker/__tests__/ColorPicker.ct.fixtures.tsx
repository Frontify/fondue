/* (c) Copyright Frontify Ltd., all rights reserved. */

import { ColorPicker } from '../ColorPicker';

const COLOR_PICKER_TEST_ID = 'fondue-color-picker';
const COLOR_PICKER_VALUE_INPUT_TEST_ID = 'fondue-color-picker-value-input';
const COLOR_PICKER_GRADIENT_INPUT_TEST_ID = 'fondue-color-picker-gradient-input';
const SAMPLE_COLOR_INPUT_VALUE = {
    red: 255,
    green: 170,
    blue: 0,
    alpha: 0.8,
};

export const Default = () => (
    <ColorPicker.Root data-test-id={COLOR_PICKER_TEST_ID}>
        <ColorPicker.Values data-test-id={COLOR_PICKER_VALUE_INPUT_TEST_ID} />
        <ColorPicker.Gradient data-test-id={COLOR_PICKER_GRADIENT_INPUT_TEST_ID} />
    </ColorPicker.Root>
);

export const ShowHEXColorFormatByDefault = () => (
    <ColorPicker.Root data-test-id={COLOR_PICKER_TEST_ID}>
        <ColorPicker.Values data-test-id={COLOR_PICKER_VALUE_INPUT_TEST_ID} />
    </ColorPicker.Root>
);

export const ShowHEXColorExplicitly = () => (
    <ColorPicker.Root defaultFormat="HEX" data-test-id={COLOR_PICKER_TEST_ID}>
        <ColorPicker.Values data-test-id={COLOR_PICKER_VALUE_INPUT_TEST_ID} />
    </ColorPicker.Root>
);

export const ShowRGBAColorExplicitly = () => (
    <ColorPicker.Root defaultFormat="RGBA" data-test-id={COLOR_PICKER_TEST_ID}>
        <ColorPicker.Values data-test-id={COLOR_PICKER_VALUE_INPUT_TEST_ID} />
    </ColorPicker.Root>
);

export const ShowHEXColorValue = () => (
    <ColorPicker.Root currentColor={SAMPLE_COLOR_INPUT_VALUE} defaultFormat="HEX" data-test-id={COLOR_PICKER_TEST_ID}>
        <ColorPicker.Values data-test-id={COLOR_PICKER_VALUE_INPUT_TEST_ID} />
    </ColorPicker.Root>
);

export const ShowRGBAColorValue = () => (
    <ColorPicker.Root currentColor={SAMPLE_COLOR_INPUT_VALUE} defaultFormat="RGBA" data-test-id={COLOR_PICKER_TEST_ID}>
        <ColorPicker.Values data-test-id={COLOR_PICKER_VALUE_INPUT_TEST_ID} />
    </ColorPicker.Root>
);

export const TriggerColorChangeEventFromLongHEXInput = ({ onChange }: { onChange: (...args: unknown[]) => void }) => (
    <ColorPicker.Root
        onColorChange={onChange}
        currentColor={SAMPLE_COLOR_INPUT_VALUE}
        defaultFormat="HEX"
        data-test-id={COLOR_PICKER_TEST_ID}
    >
        <ColorPicker.Values data-test-id={COLOR_PICKER_VALUE_INPUT_TEST_ID} />
    </ColorPicker.Root>
);

export const TriggerColorChangeEventFromRGBInput = ({ onChange }: { onChange: (...args: unknown[]) => void }) => (
    <ColorPicker.Root
        onColorChange={onChange}
        currentColor={SAMPLE_COLOR_INPUT_VALUE}
        defaultFormat="RGBA"
        data-test-id={COLOR_PICKER_TEST_ID}
    >
        <ColorPicker.Values data-test-id={COLOR_PICKER_VALUE_INPUT_TEST_ID} />
    </ColorPicker.Root>
);

export const MoveSaturationHandleOnValueChange = ({ isUpdated = false }: { isUpdated?: boolean }) => {
    if (isUpdated) {
        return (
            <ColorPicker.Root
                currentColor={{ red: 100, green: 0, blue: 0, alpha: 0.4 }}
                defaultFormat="RGBA"
                data-test-id={COLOR_PICKER_TEST_ID}
            >
                <ColorPicker.Values data-test-id={COLOR_PICKER_VALUE_INPUT_TEST_ID} />
                <ColorPicker.Gradient data-test-id={COLOR_PICKER_GRADIENT_INPUT_TEST_ID} />
            </ColorPicker.Root>
        );
    }

    return (
        <ColorPicker.Root
            currentColor={{ red: 255, green: 0, blue: 0, alpha: 0.4 }}
            defaultFormat="RGBA"
            data-test-id={COLOR_PICKER_TEST_ID}
        >
            <ColorPicker.Values data-test-id={COLOR_PICKER_VALUE_INPUT_TEST_ID} />
            <ColorPicker.Gradient data-test-id={COLOR_PICKER_GRADIENT_INPUT_TEST_ID} />
        </ColorPicker.Root>
    );
};

export const MoveHueHandleOnValueChange = ({ isUpdated = false }: { isUpdated?: boolean }) => {
    if (isUpdated) {
        return (
            <ColorPicker.Root
                currentColor={{ red: 0, green: 255, blue: 0, alpha: 0.4 }}
                defaultFormat="RGBA"
                data-test-id={COLOR_PICKER_TEST_ID}
            >
                <ColorPicker.Values data-test-id={COLOR_PICKER_VALUE_INPUT_TEST_ID} />
                <ColorPicker.Gradient data-test-id={COLOR_PICKER_GRADIENT_INPUT_TEST_ID} />
            </ColorPicker.Root>
        );
    }

    return (
        <ColorPicker.Root
            currentColor={{ red: 255, green: 0, blue: 0, alpha: 0.4 }}
            defaultFormat="RGBA"
            data-test-id={COLOR_PICKER_TEST_ID}
        >
            <ColorPicker.Values data-test-id={COLOR_PICKER_VALUE_INPUT_TEST_ID} />
            <ColorPicker.Gradient data-test-id={COLOR_PICKER_GRADIENT_INPUT_TEST_ID} />
        </ColorPicker.Root>
    );
};

export const MoveAlphaHandleOnValueChange = ({ isUpdated = false }: { isUpdated?: boolean }) => {
    if (isUpdated) {
        return (
            <ColorPicker.Root
                currentColor={{ red: 255, green: 0, blue: 0, alpha: 0.9 }}
                defaultFormat="RGBA"
                data-test-id={COLOR_PICKER_TEST_ID}
            >
                <ColorPicker.Values data-test-id={COLOR_PICKER_VALUE_INPUT_TEST_ID} />
                <ColorPicker.Gradient data-test-id={COLOR_PICKER_GRADIENT_INPUT_TEST_ID} />
            </ColorPicker.Root>
        );
    }

    return (
        <ColorPicker.Root
            currentColor={{ red: 255, green: 0, blue: 0, alpha: 0.4 }}
            defaultFormat="RGBA"
            data-test-id={COLOR_PICKER_TEST_ID}
        >
            <ColorPicker.Values data-test-id={COLOR_PICKER_VALUE_INPUT_TEST_ID} />
            <ColorPicker.Gradient data-test-id={COLOR_PICKER_GRADIENT_INPUT_TEST_ID} />
        </ColorPicker.Root>
    );
};

export const TriggerColorChangeOnGradientHandleMove = ({ onChange }: { onChange: (...args: unknown[]) => void }) => (
    <ColorPicker.Root
        onColorChange={onChange}
        currentColor={{ red: 255, green: 0, blue: 0, alpha: 0.4 }}
        defaultFormat="RGBA"
        data-test-id={COLOR_PICKER_TEST_ID}
    >
        <ColorPicker.Values data-test-id={COLOR_PICKER_VALUE_INPUT_TEST_ID} />
        <ColorPicker.Gradient data-test-id={COLOR_PICKER_GRADIENT_INPUT_TEST_ID} />
    </ColorPicker.Root>
);

export const ColorPickerInputShouldRenderRgbaValue = () => (
    <ColorPicker.Input
        aria-label="Color picker input"
        currentColor={{
            red: 255,
            green: 0,
            blue: 0,
            alpha: 0.4,
            name: 'rgba(255, 0, 0, 0.4)',
        }}
        onClear={() => {}}
    />
);

export const ColorPickerInputShouldRenderHexValue = () => (
    <ColorPicker.Input
        aria-label="Color picker input"
        currentColor={{
            red: 255,
            green: 0,
            blue: 0,
            alpha: 0.4,
            name: '#ff0000',
        }}
        onClear={() => {}}
    />
);

export const ColorPickerInputShouldDisplayADisabledButton = () => (
    <ColorPicker.Input
        aria-label="Color picker input"
        currentColor={{
            red: 255,
            green: 0,
            blue: 0,
            alpha: 0.4,
            name: '#ff0000',
        }}
        disabled
        onClear={() => {}}
    />
);

export const DisplayCorrectClearIconColorsInDifferentHover = () => (
    <ColorPicker.Input
        aria-label="Color picker input"
        currentColor={{
            red: 255,
            green: 0,
            blue: 0,
            alpha: 0.4,
            name: '#ff0000',
        }}
        onClear={() => {}}
        data-test-id="color-picker-input"
    />
);
