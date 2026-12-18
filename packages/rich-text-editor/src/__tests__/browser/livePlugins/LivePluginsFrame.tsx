/* (c) Copyright Frontify Ltd., all rights reserved. */

// Mounted by livePlugins.ct.tsx: a host that fills the mention list after the editor has mounted.

import { type ReactNode, useState } from 'react';

import { RichTextEditor, type RteDocument } from '../../../index';
import { defaultPlugins, mentionPlugin } from '../../../plugins';

const LOADED_PEOPLE = [{ id: 'ada', username: 'ada', name: 'Ada Lovelace' }];

/** The host's editor, with the mention list empty until "Load people" is clicked. */
export const LivePluginsFrame = (): ReactNode => {
    const [people, setPeople] = useState<typeof LOADED_PEOPLE>([]);
    const [value, setValue] = useState<RteDocument>();

    // Built inline on every render, as the `plugins` docs allow.
    const plugins = [...defaultPlugins, mentionPlugin({ items: people })];

    // The button sits above the editor so the open picker never covers it.
    return (
        <>
            <button
                type="button"
                onClick={() => setPeople(LOADED_PEOPLE)}
                // Keeps the editor's focus and selection, as a host's async load does while the user types.
                onMouseDown={(event) => event.preventDefault()}
            >
                Load people
            </button>
            <RichTextEditor value={value} onChange={setValue} plugins={plugins} />
            <output>{JSON.stringify(value)}</output>
        </>
    );
};
