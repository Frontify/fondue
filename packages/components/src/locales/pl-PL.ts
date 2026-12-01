/* (c) Copyright Frontify Ltd., all rights reserved. */

import { pl as dateLocale } from 'date-fns/locale';

import { type LocaleConfig } from './types';

const translations = {
    AssetInput_browse: 'Przeglądaj',
    AssetInput_upload: 'Prześlij',
    Badge_dismiss: 'Zamknij ${label}',
    Card_deselect: 'Odznacz',
    Card_select: 'Wybierz',
    ColorPicker_blueChannel: 'Niebieski kanał koloru',
    ColorPicker_greenChannel: 'Zielony kanał koloru',
    ColorPicker_hexInvalid:
        'Nieprawidłowy kod szesnastkowy. Użyj 3 lub 6 znaków od 0 do 9 i od A do F, na przykład 1A2B3C.',
    ColorPicker_hexValue: 'Wartość koloru szesnastkowego',
    ColorPicker_opacity: 'Przezroczystość koloru',
    ColorPicker_redChannel: 'Czerwony kanał koloru',
    ColorPicker_selectColor: 'Wybierz kolor',
    ColorPicker_selectFormat: 'Wybierz format koloru',
    DatePicker_selectDate: 'Wybierz datę',
    Dialog_close: 'Zamknij',
    Flyout_close: 'Zamknij',
    Notice_dismiss: 'Zamknij powiadomienie',
    Select_additionalItemsSelected: '${count} dodatkowych elementów wybranych',
    Select_clear: 'wyczyść pole',
    Select_error: 'Błąd',
    Select_mixed: 'Mieszane',
    Select_mixedCount: '${count} mieszane',
    Select_multipleItemsSelected: '${count} elementów wybranych',
    Select_selectedCount: '${count} wybranych: ${items}',
    Select_selectedItemsCount: '${count} wybranych',
    Select_singleItemSelected: '1 element wybrany',
    Select_toggleMenu: 'przełącz menu',
    Slider_maximum: 'Maksimum',
    Slider_minimum: 'Minimum',
    Slider_valueOfCount: 'Wartość ${index} z ${count}',
    Switch_defaultLabel: 'Przełącznik',
    Table_sortAscending: 'Sortuj rosnąco',
    Table_sortByAscending: 'Sortuj według ${column} rosnąco',
    Table_sortByDescending: 'Sortuj według ${column} malejąco',
    Table_sortDescending: 'Sortuj malejąco',
    Tabs_moreTabs: 'Więcej kart',
    Tag_add: 'Dodaj ${label}',
    Tag_dismiss: 'Zamknij ${label}',
    Tree_checkboxHint: 'Wybierane, naciśnij Tab, aby skupić się na polu wyboru.',
    Tree_loading: 'Ładowanie…',
    Tree_renameInputLabel: 'Nowa nazwa',
    Tree_reorderHint: 'Naciśnij Control Shift D, aby przenieść.',
};

export const plPL: LocaleConfig = {
    translationStrings: translations,
    dateLocale,
    lang: 'pl-PL',
};
