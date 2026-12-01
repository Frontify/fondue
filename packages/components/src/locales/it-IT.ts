/* (c) Copyright Frontify Ltd., all rights reserved. */

import { it as dateLocale } from 'date-fns/locale';

import { type LocaleConfig } from './types';

const translations = {
    AssetInput_browse: 'Sfoglia',
    AssetInput_upload: 'Carica',
    Badge_dismiss: 'Chiudi ${label}',
    Card_deselect: 'Deseleziona',
    Card_select: 'Seleziona',
    ColorPicker_blueChannel: 'Canale colore blu',
    ColorPicker_greenChannel: 'Canale colore verde',
    ColorPicker_hexInvalid: 'Codice esadecimale non valido. Usa 3 o 6 caratteri da 0 a 9 e da A a F, come 1A2B3C.',
    ColorPicker_hexValue: 'Valore colore esadecimale',
    ColorPicker_opacity: 'Opacità del colore',
    ColorPicker_redChannel: 'Canale colore rosso',
    ColorPicker_selectColor: 'Seleziona colore',
    ColorPicker_selectFormat: 'Seleziona un formato di colore',
    DatePicker_selectDate: 'Seleziona data',
    Dialog_close: 'Chiudi',
    Flyout_close: 'Chiudi',
    Notice_dismiss: 'Chiudi avviso',
    Select_additionalItemsSelected: '${count} elementi aggiuntivi selezionati',
    Select_clear: 'cancella input',
    Select_error: 'Errore',
    Select_mixed: 'Misti',
    Select_mixedCount: '${count} misti',
    Select_multipleItemsSelected: '${count} elementi selezionati',
    Select_selectedCount: '${count} selezionato: ${items}',
    Select_selectedItemsCount: '${count} selezionati',
    Select_singleItemSelected: '1 elemento selezionato',
    Select_toggleMenu: 'attiva menu',
    Slider_maximum: 'Massimo',
    Slider_minimum: 'Minimo',
    Slider_valueOfCount: 'Valore ${index} di ${count}',
    Switch_defaultLabel: 'Interruttore',
    Table_sortAscending: 'Ordina crescente',
    Table_sortByAscending: 'Ordina per ${column} crescente',
    Table_sortByDescending: 'Ordina per ${column} decrescente',
    Table_sortDescending: 'Ordina decrescente',
    Tabs_moreTabs: 'Altre schede',
    Tag_add: 'Aggiungi ${label}',
    Tag_dismiss: 'Chiudi ${label}',
    Tree_checkboxHint: 'Selezionabile, premi Tab per mettere a fuoco la casella.',
    Tree_loading: 'Caricamento…',
    Tree_renameInputLabel: 'Nuovo nome',
    Tree_reorderHint: 'Premi Ctrl Maiusc D per spostare.',
};

export const itIT: LocaleConfig = {
    translationStrings: translations,
    dateLocale,
    lang: 'it-IT',
};
