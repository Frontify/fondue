/* (c) Copyright Frontify Ltd., all rights reserved. */

import { render } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { ScrollArea } from '../ScrollArea';

const VIEWPORT_TEST_ID = 'fondue-scroll-area-viewport';

describe('ScrollArea ref', () => {
    it('should point to the viewport', () => {
        const ref = createRef<HTMLDivElement>();
        const { getByTestId } = render(<ScrollArea ref={ref}>Content</ScrollArea>);

        expect(ref.current).toBe(getByTestId(VIEWPORT_TEST_ID));
    });

    it('should call a callback ref with the viewport', () => {
        const ref = vi.fn();
        const { getByTestId } = render(<ScrollArea ref={ref}>Content</ScrollArea>);

        expect(ref).toHaveBeenCalledWith(getByTestId(VIEWPORT_TEST_ID));
    });
});
