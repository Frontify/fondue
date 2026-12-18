/* (c) Copyright Frontify Ltd., all rights reserved. */

/** Which type's editing UI is open, and how to redraw the views that show it. */
export type OpenEditors = { type: string | null; repaint: () => void };
