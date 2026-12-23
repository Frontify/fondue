/* (c) Copyright Frontify Ltd., all rights reserved. */

import { useState } from 'react';

import { Dropdown } from '#/index';

type Period = 'day' | 'week';

export const NarrowHandler = () => (
    <Dropdown.RadioGroup value="day" onValueChange={(value: Period) => console.log(value)}>
        <Dropdown.RadioItem value="day">Day</Dropdown.RadioItem>
    </Dropdown.RadioGroup>
);

export const UnionStateSetter = () => {
    const [period, setPeriod] = useState<Period>('day');
    return (
        <Dropdown.RadioGroup value={period} onValueChange={setPeriod}>
            <Dropdown.RadioItem value="day">Day</Dropdown.RadioItem>
        </Dropdown.RadioGroup>
    );
};

export const PlainStringState = () => {
    const [text, setText] = useState('day');
    return (
        <Dropdown.RadioGroup value={text} onValueChange={setText}>
            <Dropdown.RadioItem value="day">Day</Dropdown.RadioItem>
        </Dropdown.RadioGroup>
    );
};

export const ValueOutsideHandlerUnion = () => (
    // @ts-expect-error - value "month" is outside the handler's union
    <Dropdown.RadioGroup value="month" onValueChange={(value: Period) => console.log(value)}>
        <Dropdown.RadioItem value="day">Day</Dropdown.RadioItem>
    </Dropdown.RadioGroup>
);
