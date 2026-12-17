/* (c) Copyright Frontify Ltd., all rights reserved. */

import { Checkbox } from '../Checkbox';

export const CheckedIcon = () => <Checkbox defaultValue data-test-id="checkbox-root" />;

export const IndeterminateIcon = () => <Checkbox defaultValue="indeterminate" data-test-id="checkbox-root" />;

export const WithoutAnyIconIfUnchecked = () => <Checkbox defaultValue={false} data-test-id="checkbox-root" />;

export const EmitsTheChangeEvent = ({ onChange }: { onChange: (...args: unknown[]) => void }) => (
    <Checkbox onChange={onChange} data-test-id="checkbox-root" />
);

export const EmitsTheFocusAndBlurEvents = ({
    onFocus,
    onBlur,
}: {
    onFocus: (...args: unknown[]) => void;
    onBlur: (...args: unknown[]) => void;
}) => <Checkbox onFocus={onFocus} onBlur={onBlur} data-test-id="checkbox-root" />;

export const ErrorStatus = () => <Checkbox status="error" data-test-id="checkbox-root" />;
