/* (c) Copyright Frontify Ltd., all rights reserved. */

import { Tabs } from '../Tabs';

import { ControlledTabs } from './ControlledTabs';

const TABS_ROOT_TEST_ID = 'test-tabs-root';
const FIRST_TAB_TRIGGER_TEST_ID = 'test-first-tab-trigger';
const FIRST_TAB_CONTENT_TEST_ID = 'test-first-tab-content';
const SECOND_TAB_TRIGGER_TEST_ID = 'test-second-tab-trigger';
const SECOND_TAB_CONTENT_TEST_ID = 'test-second-tab-content';
const THIRD_TAB_TRIGGER_TEST_ID = 'test-third-tab-trigger';
const THIRD_TAB_CONTENT_TEST_ID = 'test-third-tab-content';

export const FirstTabActive = () => (
    <Tabs.Root data-test-id={TABS_ROOT_TEST_ID}>
        <Tabs.Tab value="first">
            <Tabs.Trigger data-test-id={FIRST_TAB_TRIGGER_TEST_ID}>First Tab</Tabs.Trigger>
            <Tabs.Content data-test-id={FIRST_TAB_CONTENT_TEST_ID}>First Content</Tabs.Content>
        </Tabs.Tab>
        <Tabs.Tab value="second">
            <Tabs.Trigger data-test-id={SECOND_TAB_TRIGGER_TEST_ID}>Second Tab</Tabs.Trigger>
            <Tabs.Content data-test-id={SECOND_TAB_CONTENT_TEST_ID}>Second Content</Tabs.Content>
        </Tabs.Tab>
    </Tabs.Root>
);

export const RerenderWhenTheTriggerContentChanges = ({ isUpdated = false }: { isUpdated?: boolean }) => {
    if (isUpdated) {
        return (
            <Tabs.Root data-test-id={TABS_ROOT_TEST_ID}>
                <Tabs.Tab value="first">
                    <Tabs.Trigger data-test-id={FIRST_TAB_TRIGGER_TEST_ID}>Swapped Tab</Tabs.Trigger>
                    <Tabs.Content data-test-id={FIRST_TAB_CONTENT_TEST_ID}>First Content</Tabs.Content>
                </Tabs.Tab>
                <Tabs.Tab value="second">
                    <Tabs.Trigger data-test-id={SECOND_TAB_TRIGGER_TEST_ID}>Second Tab</Tabs.Trigger>
                    <Tabs.Content data-test-id={SECOND_TAB_CONTENT_TEST_ID}>Second Content</Tabs.Content>
                </Tabs.Tab>
            </Tabs.Root>
        );
    }

    return (
        <Tabs.Root data-test-id={TABS_ROOT_TEST_ID}>
            <Tabs.Tab value="first">
                <Tabs.Trigger data-test-id={FIRST_TAB_TRIGGER_TEST_ID}>First Tab</Tabs.Trigger>
                <Tabs.Content data-test-id={FIRST_TAB_CONTENT_TEST_ID}>First Content</Tabs.Content>
            </Tabs.Tab>
            <Tabs.Tab value="second">
                <Tabs.Trigger data-test-id={SECOND_TAB_TRIGGER_TEST_ID}>Second Tab</Tabs.Trigger>
                <Tabs.Content data-test-id={SECOND_TAB_CONTENT_TEST_ID}>Second Content</Tabs.Content>
            </Tabs.Tab>
        </Tabs.Root>
    );
};

export const DefaultTabActive = () => (
    <Tabs.Root data-test-id={TABS_ROOT_TEST_ID} defaultActiveTab="second">
        <Tabs.Tab value="first">
            <Tabs.Trigger data-test-id={FIRST_TAB_TRIGGER_TEST_ID}>First Tab</Tabs.Trigger>
            <Tabs.Content data-test-id={FIRST_TAB_CONTENT_TEST_ID}>First Content</Tabs.Content>
        </Tabs.Tab>
        <Tabs.Tab value="second">
            <Tabs.Trigger data-test-id={SECOND_TAB_TRIGGER_TEST_ID}>Second Tab</Tabs.Trigger>
            <Tabs.Content data-test-id={SECOND_TAB_CONTENT_TEST_ID}>Second Content</Tabs.Content>
        </Tabs.Tab>
    </Tabs.Root>
);

export const NotAllowDisabledTabToBeSelected = () => (
    <Tabs.Root data-test-id={TABS_ROOT_TEST_ID}>
        <Tabs.Tab value="first">
            <Tabs.Trigger data-test-id={FIRST_TAB_TRIGGER_TEST_ID}>First Tab</Tabs.Trigger>
            <Tabs.Content data-test-id={FIRST_TAB_CONTENT_TEST_ID}>First Content</Tabs.Content>
        </Tabs.Tab>
        <Tabs.Tab value="second" disabled>
            <Tabs.Trigger data-test-id={SECOND_TAB_TRIGGER_TEST_ID}>Second Tab</Tabs.Trigger>
            <Tabs.Content data-test-id={SECOND_TAB_CONTENT_TEST_ID}>Second Content</Tabs.Content>
        </Tabs.Tab>
        <Tabs.Tab value="third">
            <Tabs.Trigger data-test-id={THIRD_TAB_TRIGGER_TEST_ID}>Third Tab</Tabs.Trigger>
            <Tabs.Content data-test-id={THIRD_TAB_CONTENT_TEST_ID}>Third Content</Tabs.Content>
        </Tabs.Tab>
    </Tabs.Root>
);

export const UpdateTheDisabledStateAfterTheInitialRender = ({ isUpdated = false }: { isUpdated?: boolean }) => {
    if (isUpdated) {
        return (
            <Tabs.Root data-test-id={TABS_ROOT_TEST_ID}>
                <Tabs.Tab value="first">
                    <Tabs.Trigger data-test-id={FIRST_TAB_TRIGGER_TEST_ID}>First Tab</Tabs.Trigger>
                    <Tabs.Content data-test-id={FIRST_TAB_CONTENT_TEST_ID}>First Content</Tabs.Content>
                </Tabs.Tab>
                <Tabs.Tab value="second" disabled>
                    <Tabs.Trigger data-test-id={SECOND_TAB_TRIGGER_TEST_ID}>Second Tab</Tabs.Trigger>
                    <Tabs.Content data-test-id={SECOND_TAB_CONTENT_TEST_ID}>Second Content</Tabs.Content>
                </Tabs.Tab>
            </Tabs.Root>
        );
    }

    return (
        <Tabs.Root data-test-id={TABS_ROOT_TEST_ID}>
            <Tabs.Tab value="first">
                <Tabs.Trigger data-test-id={FIRST_TAB_TRIGGER_TEST_ID}>First Tab</Tabs.Trigger>
                <Tabs.Content data-test-id={FIRST_TAB_CONTENT_TEST_ID}>First Content</Tabs.Content>
            </Tabs.Tab>
            <Tabs.Tab value="second">
                <Tabs.Trigger data-test-id={SECOND_TAB_TRIGGER_TEST_ID}>Second Tab</Tabs.Trigger>
                <Tabs.Content data-test-id={SECOND_TAB_CONTENT_TEST_ID}>Second Content</Tabs.Content>
            </Tabs.Tab>
        </Tabs.Root>
    );
};

export const NoPadding = () => (
    <Tabs.Root padding="none">
        <Tabs.Tab value="first">
            <Tabs.Trigger data-test-id={FIRST_TAB_TRIGGER_TEST_ID}>First Tab</Tabs.Trigger>
            <Tabs.Content data-test-id={FIRST_TAB_CONTENT_TEST_ID}>First Content</Tabs.Content>
        </Tabs.Tab>
    </Tabs.Root>
);

export const TightPadding = () => (
    <Tabs.Root padding="tight">
        <Tabs.Tab value="first">
            <Tabs.Trigger data-test-id={FIRST_TAB_TRIGGER_TEST_ID}>First Tab</Tabs.Trigger>
            <Tabs.Content data-test-id={FIRST_TAB_CONTENT_TEST_ID}>First Content</Tabs.Content>
        </Tabs.Tab>
    </Tabs.Root>
);

export const CompactPadding = () => (
    <Tabs.Root padding="compact">
        <Tabs.Tab value="first">
            <Tabs.Trigger data-test-id={FIRST_TAB_TRIGGER_TEST_ID}>First Tab</Tabs.Trigger>
            <Tabs.Content data-test-id={FIRST_TAB_CONTENT_TEST_ID}>First Content</Tabs.Content>
        </Tabs.Tab>
    </Tabs.Root>
);

export const ComfortablePadding = () => (
    <Tabs.Root padding="comfortable">
        <Tabs.Tab value="first">
            <Tabs.Trigger data-test-id={FIRST_TAB_TRIGGER_TEST_ID}>First Tab</Tabs.Trigger>
            <Tabs.Content data-test-id={FIRST_TAB_CONTENT_TEST_ID}>First Content</Tabs.Content>
        </Tabs.Tab>
    </Tabs.Root>
);

export const SpaciousPadding = () => (
    <Tabs.Root padding="spacious">
        <Tabs.Tab value="first">
            <Tabs.Trigger data-test-id={FIRST_TAB_TRIGGER_TEST_ID}>First Tab</Tabs.Trigger>
            <Tabs.Content data-test-id={FIRST_TAB_CONTENT_TEST_ID}>First Content</Tabs.Content>
        </Tabs.Tab>
    </Tabs.Root>
);

export const OverflowingTabs = () => (
    <Tabs.Root data-test-id={TABS_ROOT_TEST_ID}>
        <Tabs.Tab value="first">
            <Tabs.Trigger data-test-id={FIRST_TAB_TRIGGER_TEST_ID}>First Tab with long test after</Tabs.Trigger>
            <Tabs.Content data-test-id={FIRST_TAB_CONTENT_TEST_ID}>First Content</Tabs.Content>
        </Tabs.Tab>
        <Tabs.Tab value="second" disabled>
            <Tabs.Trigger data-test-id={SECOND_TAB_TRIGGER_TEST_ID}>Second Tab with long test after</Tabs.Trigger>
            <Tabs.Content data-test-id={SECOND_TAB_CONTENT_TEST_ID}>Second Content</Tabs.Content>
        </Tabs.Tab>
        <Tabs.Tab value="third">
            <Tabs.Trigger data-test-id={THIRD_TAB_TRIGGER_TEST_ID}>Third Tab with long test after</Tabs.Trigger>
            <Tabs.Content data-test-id={THIRD_TAB_CONTENT_TEST_ID}>Third Content</Tabs.Content>
        </Tabs.Tab>
    </Tabs.Root>
);

export const ShowOverflowingTabsOnSelect = () => (
    <Tabs.Root data-test-id={TABS_ROOT_TEST_ID}>
        <Tabs.Tab value="first">
            <Tabs.Trigger data-test-id={FIRST_TAB_TRIGGER_TEST_ID}>First Tab with long test after</Tabs.Trigger>
            <Tabs.Content data-test-id={FIRST_TAB_CONTENT_TEST_ID}>First Content</Tabs.Content>
        </Tabs.Tab>
        <Tabs.Tab value="second">
            <Tabs.Trigger data-test-id={SECOND_TAB_TRIGGER_TEST_ID}>Second Tab with long test after</Tabs.Trigger>
            <Tabs.Content data-test-id={SECOND_TAB_CONTENT_TEST_ID}>Second Content</Tabs.Content>
        </Tabs.Tab>
        <Tabs.Tab value="third">
            <Tabs.Trigger data-test-id={THIRD_TAB_TRIGGER_TEST_ID}>Third Tab with long test after</Tabs.Trigger>
            <Tabs.Content data-test-id={THIRD_TAB_CONTENT_TEST_ID}>Third Content</Tabs.Content>
        </Tabs.Tab>
    </Tabs.Root>
);

export const OverflowingTabsInDropdown = ({
    firstTabTriggerText,
    secondTabTriggerText,
    thirdTabTriggerText,
}: {
    firstTabTriggerText: string;
    secondTabTriggerText: string;
    thirdTabTriggerText: string;
}) => (
    <Tabs.Root data-test-id={TABS_ROOT_TEST_ID}>
        <Tabs.Tab value="first">
            <Tabs.Trigger data-test-id={FIRST_TAB_TRIGGER_TEST_ID}>{firstTabTriggerText}</Tabs.Trigger>
            <Tabs.Content data-test-id={FIRST_TAB_CONTENT_TEST_ID}>First Content</Tabs.Content>
        </Tabs.Tab>
        <Tabs.Tab value="second" disabled>
            <Tabs.Trigger data-test-id={SECOND_TAB_TRIGGER_TEST_ID}>{secondTabTriggerText}</Tabs.Trigger>
            <Tabs.Content data-test-id={SECOND_TAB_CONTENT_TEST_ID}>Second Content</Tabs.Content>
        </Tabs.Tab>
        <Tabs.Tab value="third">
            <Tabs.Trigger data-test-id={THIRD_TAB_TRIGGER_TEST_ID}>{thirdTabTriggerText}</Tabs.Trigger>
            <Tabs.Content data-test-id={THIRD_TAB_CONTENT_TEST_ID}>Third Content</Tabs.Content>
        </Tabs.Tab>
    </Tabs.Root>
);

export const NameTheOverflowButton = () => (
    <Tabs.Root data-test-id={TABS_ROOT_TEST_ID}>
        <Tabs.Tab value="first">
            <Tabs.Trigger>First Tab with long test after</Tabs.Trigger>
            <Tabs.Content>First Content</Tabs.Content>
        </Tabs.Tab>
        <Tabs.Tab value="second">
            <Tabs.Trigger>Second Tab with long test after</Tabs.Trigger>
            <Tabs.Content>Second Content</Tabs.Content>
        </Tabs.Tab>
        <Tabs.Tab value="third">
            <Tabs.Trigger>Third Tab with long test after</Tabs.Trigger>
            <Tabs.Content>Third Content</Tabs.Content>
        </Tabs.Tab>
    </Tabs.Root>
);

export const CallOncePerClickWhenControlled = ({
    onActiveTabChange,
}: {
    onActiveTabChange: (value: string) => void;
}) => <ControlledTabs onActiveTabChange={onActiveTabChange} />;

export const CallOncePerClickWhenUncontrolled = ({
    onActiveTabChange,
}: {
    onActiveTabChange: (value: string) => void;
}) => (
    <Tabs.Root defaultActiveTab="first" onActiveTabChange={onActiveTabChange}>
        <Tabs.Tab value="first">
            <Tabs.Trigger data-test-id={FIRST_TAB_TRIGGER_TEST_ID}>First Tab</Tabs.Trigger>
            <Tabs.Content>First Content</Tabs.Content>
        </Tabs.Tab>
        <Tabs.Tab value="second">
            <Tabs.Trigger data-test-id={SECOND_TAB_TRIGGER_TEST_ID}>Second Tab</Tabs.Trigger>
            <Tabs.Content>Second Content</Tabs.Content>
        </Tabs.Tab>
    </Tabs.Root>
);

export const CallAgainWhenTheParentRefusesTheChange = ({
    onActiveTabChange,
}: {
    onActiveTabChange: (value: string) => void;
}) => <ControlledTabs ignoreChanges onActiveTabChange={onActiveTabChange} />;
