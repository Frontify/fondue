/* (c) Copyright Frontify Ltd., all rights reserved. */

import { itIT } from '../../../locales';
import { Label } from '../../Label/Label';
import { ThemeProvider } from '../../ThemeProvider/ThemeProvider';
import { Slider } from '../Slider';

const SLIDER_TEST_ID = 'test-slider';
const ARIA_LABEL = 'test slider';

export const TwoSliders = () => (
    <Slider data-test-id={SLIDER_TEST_ID} aria-label={ARIA_LABEL} defaultValue={[33, 67]} />
);

export const DefaultValue = () => <Slider aria-label={ARIA_LABEL} defaultValue={[50]} />;

export const ControlledValue = () => <Slider aria-label={ARIA_LABEL} value={[20]} />;

export const CustomAriaAttributesAndTestId = () => (
    <Slider
        data-test-id={SLIDER_TEST_ID}
        aria-label="custom-label"
        aria-labelledby="custom-label"
        aria-describedby="custom-description"
        defaultValue={[0]}
    />
);

export const NameARangeSliderAsAGroup = () => (
    <Slider data-test-id={SLIDER_TEST_ID} aria-label={ARIA_LABEL} defaultValue={[20, 80]} />
);

export const DescribeEveryThumbOfARangeSlider = () => (
    <Slider
        data-test-id={SLIDER_TEST_ID}
        aria-label={ARIA_LABEL}
        aria-describedby="range-description"
        defaultValue={[20, 80]}
    />
);

export const TranslateTheThumbNamesOfARangeSlider = () => (
    <ThemeProvider locale={itIT}>
        <Slider aria-label={ARIA_LABEL} defaultValue={[20, 80]} />
    </ThemeProvider>
);

export const NumberTheThumbsOfASlider = () => <Slider aria-label={ARIA_LABEL} defaultValue={[10, 50, 90]} />;

export const MarkTheThumbsOfADisabledSliderAs = () => (
    <Slider aria-label={ARIA_LABEL} defaultValue={[20, 80]} disabled />
);

export const FocusTheThumbWhenItsLabelIsClicked = () => (
    <div>
        <Label id="slider-label" htmlFor="slider">
            Volume
        </Label>
        <Slider id="slider" aria-labelledby="slider-label" defaultValue={[50]} />
    </div>
);

export const HandleControlledComponentBehavior = ({
    value,
    onChange,
}: {
    value: number[];
    onChange: (value: number[]) => void;
}) => <Slider aria-label="volume-control" value={value} onChange={onChange} />;

export const UpdateValuesWhenMouseDragged = ({
    onChange,
    onCommit,
}: {
    onChange: (value: number[]) => void;
    onCommit: (value: number[]) => void;
}) => <Slider aria-label="volume-control" onChange={onChange} onCommit={onCommit} defaultValue={[50]} />;

export const SetAndEnforceMinAndMaxValues = ({
    onChange,
    onCommit,
}: {
    onChange: (value: number[]) => void;
    onCommit: (value: number[]) => void;
}) => (
    <div style={{ position: 'relative', display: 'block', width: '300px', padding: '0 100px' }}>
        <Slider
            data-test-id={SLIDER_TEST_ID}
            aria-label="range"
            min={20}
            max={40}
            defaultValue={[30]}
            onChange={onChange}
            onCommit={onCommit}
        />
    </div>
);

export const NotInteractWithSliderWhenDisabled = () => (
    <Slider aria-label="disabled-slider" disabled defaultValue={[50]} data-test-id={SLIDER_TEST_ID} />
);

export const EnforceMinStepsBetweenThumbs = () => (
    <Slider aria-label="range" minStepsBetweenThumbs={10} defaultValue={[0, 50]} />
);
