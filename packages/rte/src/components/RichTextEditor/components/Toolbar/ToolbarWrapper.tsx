/* (c) Copyright Frontify Ltd., all rights reserved. */

import * as ToolbarPrimitive from '@radix-ui/react-toolbar';
import { type ElementRef, forwardRef } from 'react';

export const ToolbarWrapper = forwardRef<ElementRef<typeof ToolbarPrimitive.Root>, ToolbarPrimitive.ToolbarProps>(
    (props, ref) => <ToolbarPrimitive.Root ref={ref} aria-label="Text formatting" {...props} />,
);

ToolbarWrapper.displayName = 'ToolbarWrapper';
