/* (c) Copyright Frontify Ltd., all rights reserved. */

// @vitest-environment happy-dom

import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";

// Driven through the package's public API only, as a host mounts a document the legacy reader normalized.
import { RichTextEditor, type RteDocument, type RtePlugin } from "../../index";
import { columnBreakPlugin, defaultPlugins } from "../../plugins";

declare global {
    // eslint-disable-next-line no-var
    var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const plugins: readonly RtePlugin[] = [...defaultPlugins, columnBreakPlugin()];

const KEPT_BLOCK_KEY: RteDocument = {
    version: 1,
    // Kept keys are not in the official document type, so the stored JSON is cast from unknown.
    blocks: [
        {
            type: "paragraph",
            textStyle: "checkbox-item",
            children: [{ text: "Lorem" }],
        },
    ] as unknown as RteDocument["blocks"],
};

const KEPT_LEAF_MARK_AND_LINK_TARGET: RteDocument = {
    version: 1,
    // Kept keys are not in the official document type, so the stored JSON is cast from unknown.
    blocks: [
        {
            type: "paragraph",
            children: [
                { text: "Lorem", textStyle: "heading1" },
                { text: "page", link: { href: "/page", target: "_top" } },
            ],
        },
    ] as unknown as RteDocument["blocks"],
};

const BULLET_LIST_COLUMN_BREAK_PARAGRAPH: RteDocument = {
    version: 1,
    blocks: [
        {
            type: "bulletList",
            children: [
                {
                    type: "listItem",
                    children: [
                        { type: "paragraph", children: [{ text: "one" }] },
                    ],
                },
            ],
        },
        { type: "columnBreak" },
        { type: "paragraph", children: [{ text: "after" }] },
    ],
};

const NESTED_CHECK_LIST: RteDocument = {
    version: 1,
    blocks: [
        {
            type: "checkList",
            children: [
                {
                    type: "checkItem",
                    checked: false,
                    children: [
                        { type: "paragraph", children: [{ text: "todo" }] },
                        {
                            type: "checkList",
                            children: [
                                {
                                    type: "checkItem",
                                    checked: true,
                                    children: [
                                        {
                                            type: "paragraph",
                                            children: [{ text: "nested done" }],
                                        },
                                    ],
                                },
                            ],
                        },
                    ],
                },
            ],
        },
    ],
};

const teardown: (() => void)[] = [];

const mount = (value: RteDocument) => {
    const container = window.document.createElement("div");
    window.document.body.append(container);
    const root = createRoot(container);
    const onChange = vi.fn<(doc: RteDocument) => void>();

    act(() => {
        root.render(
            <RichTextEditor
                value={value}
                onChange={onChange}
                plugins={plugins}
            />,
        );
    });
    teardown.push(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
    });

    return { container, onChange };
};

/** A paste of one paragraph, dispatched on the editable element the way a browser does. */
const paste = (container: HTMLElement, text: string): void => {
    const editable = container.querySelector("[contenteditable]");
    if (!editable) {
        throw new Error("the editor has no editable element");
    }
    const data = new DataTransfer();
    data.setData("text/html", `<p>${text}</p>`);
    data.setData("text/plain", text);
    act(() => {
        editable.dispatchEvent(
            new ClipboardEvent("paste", {
                clipboardData: data,
                bubbles: true,
                cancelable: true,
            }),
        );
    });
};

afterEach(() => {
    for (const clean of teardown.splice(0)) {
        clean();
    }
});

describe("opening a document the legacy reader normalized", () => {
    it.each([
        ["a paragraph with a kept block key", KEPT_BLOCK_KEY],
        [
            "a text with a kept leaf mark and a link with a kept target",
            KEPT_LEAF_MARK_AND_LINK_TARGET,
        ],
        [
            "a bullet list followed by a column break and a paragraph",
            BULLET_LIST_COLUMN_BREAK_PARAGRAPH,
        ],
        ["a check list with a nested level", NESTED_CHECK_LIST],
    ])("does not report %s back to the host", (_name, value) => {
        const { container, onChange } = mount(structuredClone(value));

        expect(container.querySelector("[contenteditable]")).not.toBeNull();
        expect(onChange).not.toHaveBeenCalled();
    });

    it("reports an edit once, so the silent cases above are not a spy that is never wired", () => {
        const { container, onChange } = mount(structuredClone(KEPT_BLOCK_KEY));

        paste(container, "x");

        expect(onChange).toHaveBeenCalledTimes(1);
    });
});
