/* (c) Copyright Frontify Ltd., all rights reserved. */

import { useRef, useState } from 'react';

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
    <Dropdown.RadioGroup
        // @ts-expect-error - value "month" is outside the handler's union
        value="month"
        onValueChange={(value: Period) => console.log(value)}
    >
        <Dropdown.RadioItem value="day">Day</Dropdown.RadioItem>
    </Dropdown.RadioGroup>
);

export const RefAndKey = () => {
    const groupRef = useRef<HTMLDivElement>(null);
    return (
        <Dropdown.RadioGroup
            key="period"
            ref={groupRef}
            value="day"
            onValueChange={(value: Period) => console.log(value)}
        >
            <Dropdown.RadioItem value="day">Day</Dropdown.RadioItem>
        </Dropdown.RadioGroup>
    );
};

export const WrongRefElement = () => {
    const buttonRef = useRef<HTMLButtonElement>(null);
    return (
        <Dropdown.RadioGroup
            // @ts-expect-error - a button ref cannot be attached to a menu group
            ref={buttonRef}
            value="day"
            onValueChange={(value: Period) => console.log(value)}
        >
            <Dropdown.RadioItem value="day">Day</Dropdown.RadioItem>
        </Dropdown.RadioGroup>
    );
};
