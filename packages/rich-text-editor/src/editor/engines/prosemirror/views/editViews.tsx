/* (c) Copyright Frontify Ltd., all rights reserved. */

import {
    type ComponentProps,
    createElement,
    type FunctionComponent,
    type ReactNode,
    useSyncExternalStore,
} from 'react';

import { type EditProps, type PluginRegistry, type RteEditView } from '#/core';

type EditViewMaps = Pick<PluginRegistry, 'edits' | 'drafts'>;

/**
 * The latest `edit` and `drafts` views of one editor, as an external store: the views of a
 * mounted editor follow the plugin list the host passes now, not the one it was built from.
 */
export const createEditViewStore = (registry: EditViewMaps) => {
    const listeners = new Set<() => void>();
    let { edits, drafts } = registry;
    return {
        subscribe: (onChange: () => void): (() => void) => {
            listeners.add(onChange);
            return () => {
                listeners.delete(onChange);
            };
        },
        // The registry keeps the keys of `edits` and `drafts` apart.
        viewOf: (type: string): RteEditView | undefined => edits.get(type) ?? drafts.get(type),
        set: (next: EditViewMaps): void => {
            ({ edits, drafts } = next);
            for (const listener of listeners) {
                listener();
            }
        },
    };
};

export type EditViewStore = ReturnType<typeof createEditViewStore>;

const isClassComponent = (view: RteEditView): boolean => {
    const prototype: unknown = view.prototype;
    return typeof prototype === 'object' && prototype !== null && 'isReactComponent' in prototype;
};

const isPlainFunction = (view: RteEditView): view is FunctionComponent<ComponentProps<RteEditView>> =>
    typeof view === 'function' && !isClassComponent(view);

/** Calls a plain function view as a render function, so a new view with the same output keeps its element's state. */
const renderEditView = (view: RteEditView, props: ComponentProps<RteEditView>): ReactNode => {
    if (isPlainFunction(view)) {
        return view(props);
    }

    // A class, `memo` or `forwardRef` view is an element type: it remounts when its identity changes.
    return createElement(view, props);
};

type EditSlotProps = {
    type: string;
    views: EditViewStore;
} & EditProps<Record<string, unknown>, unknown>;

/**
 * What a React-hosted view renders for its whole life: it reads the latest view for its type
 * and calls it, so the plugin list can change without the view being rebuilt.
 */
export const EditSlot = ({ type, views, ...props }: EditSlotProps): ReactNode => {
    const view = useSyncExternalStore(views.subscribe, () => views.viewOf(type));

    if (view === undefined) {
        throw new Error(
            `The plugin that drew "${type}" no longer has a view for it. Remount the editor with a new \`key\` when a plugin drops a view.`,
        );
    }

    return renderEditView(view, props);
};
