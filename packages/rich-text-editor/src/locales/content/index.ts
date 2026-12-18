/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type ContentStrings } from '../types';

import { deCHContent } from './de-CH';
import { deDEContent } from './de-DE';
import { enUSContent } from './en-US';
import { esESContent } from './es-ES';
import { frCHContent } from './fr-CH';
import { frFRContent } from './fr-FR';
import { itCHContent } from './it-CH';
import { itITContent } from './it-IT';
import { nlNLContent } from './nl-NL';
import { plPLContent } from './pl-PL';
import { ptPTContent } from './pt-PT';

/** The strings that rendered content shows, by language tag: the 11 languages of `@frontify/fondue-components`. */
export const CONTENT_STRINGS_BY_LANG: ReadonlyMap<string, ContentStrings> = new Map([
    ['de-CH', deCHContent],
    ['de-DE', deDEContent],
    ['en-US', enUSContent],
    ['es-ES', esESContent],
    ['fr-CH', frCHContent],
    ['fr-FR', frFRContent],
    ['it-CH', itCHContent],
    ['it-IT', itITContent],
    ['nl-NL', nlNLContent],
    ['pl-PL', plPLContent],
    ['pt-PT', ptPTContent],
]);
