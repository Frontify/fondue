/* (c) Copyright Frontify Ltd., all rights reserved. */

import { useState } from 'react';

import { Button } from '#/components/Button/Button';

import { Dropdown } from '../Dropdown';

const DROPDOWN_TRIGGER_TEST_ID = 'fondue-dropdown-trigger';

export type DropdownRadioFixtureProps = {
    onValueChange: (value: string) => void;
};

export const DropdownRadioFixture = ({ onValueChange }: DropdownRadioFixtureProps) => {
    const [value, setValue] = useState('one');

    const handleValueChange = (nextValue: string) => {
        setValue(nextValue);
        onValueChange(nextValue);
    };

    return (
        <Dropdown.Root>
            <Dropdown.Trigger>
                <Button data-test-id={DROPDOWN_TRIGGER_TEST_ID}>Trigger</Button>
            </Dropdown.Trigger>
            <Dropdown.Content>
                <Dropdown.RadioGroup heading="Group heading" value={value} onValueChange={handleValueChange}>
                    <Dropdown.RadioItem value="one">Item 1</Dropdown.RadioItem>
                    <Dropdown.RadioItem value="two" disabled>
                        Item 2
                    </Dropdown.RadioItem>
                    <Dropdown.RadioItem value="three">Item 3</Dropdown.RadioItem>
                </Dropdown.RadioGroup>
            </Dropdown.Content>
        </Dropdown.Root>
    );
};
