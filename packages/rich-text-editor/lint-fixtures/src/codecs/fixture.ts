/* (c) Copyright Frontify Ltd., all rights reserved. */

import { i10 } from 'prosemirror-model'; // banned
import { i24 } from 'prosemirror-view/dist/index.js'; // banned
import { i11 } from 'react'; // banned
import { i21 } from 'react-dom'; // banned
import { i12 } from 'react-dom/server'; // banned

import { i23 } from '#/__tests__/fixtures/x'; // banned
import { i3 } from '#/core'; // banned
import { i22 } from '#/core/index'; // banned
import { i1 } from '#/core/model';
import type { i15 } from '#/core/plugin';
import { type i16 } from '#/core/plugin';
import { i4 } from '#/core/plugin'; // banned
import { i5 } from '#/core/plugin/registry'; // banned
import { i2 } from '#/core/schema';
import { i6 } from '#/documentFormat'; // banned
import { type i17 } from '#/documentFormat';
import { i7 } from '#/editor'; // banned
import { i13 } from '#/index'; // banned
import { i19 } from '#/locales'; // banned
import { i8 } from '#/plugins/Bold'; // banned
import { i9 } from '#/renderer'; // banned
import { i18 } from '#/ui/ToolbarButton/ToolbarButton'; // banned

import { i25 } from '..'; // banned
import { i20 } from '../core'; // banned

import { i26 } from './../core'; // banned
import { i0 } from './htmlSpec';
import { i27 } from './markdown/starBreak.fixture'; // banned

import type { i14 } from 'react';

export const all = [
    i0,
    i1,
    i2,
    i3,
    i4,
    i5,
    i6,
    i7,
    i8,
    i9,
    i10,
    i11,
    i12,
    i13,
    i14,
    i15,
    i16,
    i17,
    i18,
    i19,
    i20,
    i21,
    i22,
    i23,
    i24,
    i25,
    i26,
    i27,
];

export { i28 } from '#/plugins'; // banned
export const later = () => import('#/plugins'); // banned
export const title = document.title; // banned
