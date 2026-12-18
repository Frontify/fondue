/* (c) Copyright Frontify Ltd., all rights reserved. */

import { createContext, type MouseEventHandler, useContext } from 'react';

type CardSelection = {
    selected: boolean;
    onSelect: MouseEventHandler<HTMLElement>;
    tabIndex?: number;
};

type CardContextValue = {
    titleId: string;
    bannerDescriptionId: string;
    hasOverlay: boolean;
    hasTitle: boolean;
    selection?: CardSelection;
    registerTitle: () => () => void;
    registerBanner: () => () => void;
    registerBannerDescription: () => () => void;
};

export const CardContext = createContext<CardContextValue | null>(null);
CardContext.displayName = 'CardContext';

export const useCardContext = () => useContext(CardContext);

type CardBannerContextValue = {
    descriptionSlot: HTMLElement | null;
};

export const CardBannerContext = createContext<CardBannerContextValue | null>(null);
CardBannerContext.displayName = 'CardBannerContext';

export const useCardBannerContext = () => useContext(CardBannerContext);
