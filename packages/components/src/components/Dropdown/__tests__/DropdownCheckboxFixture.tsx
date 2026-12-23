/* (c) Copyright Frontify Ltd., all rights reserved. */

import { useState } from 'react';

import { Button } from '#/components/Button/Button';

import { Dropdown } from '../Dropdown';

const DROPDOWN_TRIGGER_TEST_ID = 'fondue-dropdown-trigger';

export type DropdownCheckboxFixtureProps = {
    initialChecked: boolean;
    onCheckedChange: (checked: boolean) => void;
    onDisabledCheckedChange: (checked: boolean) => void;
};

export const DropdownCheckboxFixture = ({
    initialChecked,
    onCheckedChange,
    onDisabledCheckedChange,
}: DropdownCheckboxFixtureProps) => {
    const [checked, setChecked] = useState(initialChecked);

    const handleCheckedChange = (nextChecked: boolean) => {
        setChecked(nextChecked);
        onCheckedChange(nextChecked);
    };

    return (
        <Dropdown.Root>
            <Dropdown.Trigger>
                <Button data-test-id={DROPDOWN_TRIGGER_TEST_ID}>Trigger</Button>
            </Dropdown.Trigger>
            <Dropdown.Content>
                <Dropdown.Group heading="Group heading">
                    <Dropdown.CheckboxItem checked={checked} onCheckedChange={handleCheckedChange}>
                        Item 1
                    </Dropdown.CheckboxItem>
                    <Dropdown.CheckboxItem checked={false} onCheckedChange={() => {}}>
                        Item 2
                    </Dropdown.CheckboxItem>
                    <Dropdown.CheckboxItem checked={false} disabled onCheckedChange={onDisabledCheckedChange}>
                        Item 3
                    </Dropdown.CheckboxItem>
                </Dropdown.Group>
            </Dropdown.Content>
        </Dropdown.Root>
    );
};
