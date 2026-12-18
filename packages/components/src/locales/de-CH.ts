/* (c) Copyright Frontify Ltd., all rights reserved. */

import { de as dateLocale } from 'date-fns/locale';

import { type LocaleConfig } from './types';

const translations = {
    AssetInput_browse: 'Durchsuchen',
    AssetInput_upload: 'Hochladen',
    Badge_dismiss: '${label} schliessen',
    Card_deselect: 'Abwählen',
    Card_select: 'Auswählen',
    ColorPicker_blueChannel: 'Blauer Farbkanal',
    ColorPicker_greenChannel: 'Grüner Farbkanal',
    ColorPicker_hexInvalid:
        'Kein gültiger Hex-Code. Verwenden Sie 3 oder 6 Zeichen von 0 bis 9 und A bis F, zum Beispiel 1A2B3C.',
    ColorPicker_hexValue: 'Hex-Farbwert',
    ColorPicker_opacity: 'Deckkraft',
    ColorPicker_redChannel: 'Roter Farbkanal',
    ColorPicker_selectColor: 'Farbe auswählen',
    ColorPicker_selectFormat: 'Farbformat auswählen',
    DatePicker_selectDate: 'Datum auswählen',
    Dialog_close: 'Schliessen',
    Flyout_close: 'Schliessen',
    Notice_dismiss: 'Meldung schliessen',
    Select_additionalItemsSelected: '${count} weitere Elemente ausgewählt',
    Select_clear: 'Eingabe löschen',
    Select_error: 'Fehler',
    Select_mixed: 'Gemischt',
    Select_mixedCount: '${count} gemischt',
    Select_multipleItemsSelected: '${count} Elemente ausgewählt',
    Select_selectedCount: '${count} ausgewählt: ${items}',
    Select_selectedItemsCount: '${count} ausgewählt',
    Select_singleItemSelected: '1 Element ausgewählt',
    Select_toggleMenu: 'Menü umschalten',
    Slider_maximum: 'Maximum',
    Slider_minimum: 'Minimum',
    Slider_valueOfCount: 'Wert ${index} von ${count}',
    Switch_defaultLabel: 'Schalter',
    Table_sortAscending: 'Aufsteigend sortieren',
    Table_sortByAscending: 'Nach ${column} aufsteigend sortieren',
    Table_sortByDescending: 'Nach ${column} absteigend sortieren',
    Table_sortDescending: 'Absteigend sortieren',
    Tabs_moreTabs: 'Weitere Tabs',
    Tag_add: '${label} hinzufügen',
    Tag_dismiss: '${label} schliessen',
    Tree_checkboxHint: 'Auswählbar, Tab drücken, um das Kontrollkästchen zu fokussieren.',
    Tree_loading: 'Wird geladen…',
    Tree_renameInputLabel: 'Neuer Name',
    Tree_reorderHint: 'Strg Umschalt D zum Verschieben drücken.',
};

export const deCH: LocaleConfig = {
    translationStrings: translations,
    dateLocale,
    lang: 'de-CH',
};
