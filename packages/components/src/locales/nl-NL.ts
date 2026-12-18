/* (c) Copyright Frontify Ltd., all rights reserved. */

import { nl as dateLocale } from 'date-fns/locale';

import { type LocaleConfig } from './types';

const translations = {
    AssetInput_browse: 'Bladeren',
    AssetInput_upload: 'Uploaden',
    Badge_dismiss: 'Sluit ${label}',
    Card_deselect: 'Deselecteren',
    Card_select: 'Selecteren',
    ColorPicker_blueChannel: 'Blauw kleurkanaal',
    ColorPicker_greenChannel: 'Groen kleurkanaal',
    ColorPicker_hexInvalid:
        'Geen geldige hexcode. Gebruik 3 of 6 tekens van 0 tot en met 9 en A tot en met F, zoals 1A2B3C.',
    ColorPicker_hexValue: 'Hex-kleurwaarde',
    ColorPicker_opacity: 'Kleurdekking',
    ColorPicker_redChannel: 'Rood kleurkanaal',
    ColorPicker_selectColor: 'Selecteer kleur',
    ColorPicker_selectFormat: 'Selecteer een kleurformaat',
    DatePicker_selectDate: 'Selecteer datum',
    Dialog_close: 'Sluiten',
    Flyout_close: 'Sluiten',
    Notice_dismiss: 'Melding sluiten',
    Select_additionalItemsSelected: '${count} extra items geselecteerd',
    Select_clear: 'invoer wissen',
    Select_error: 'Fout',
    Select_mixed: 'Gemengd',
    Select_mixedCount: '${count} gemengd',
    Select_multipleItemsSelected: '${count} items geselecteerd',
    Select_selectedCount: '${count} geselecteerd: ${items}',
    Select_selectedItemsCount: '${count} geselecteerd',
    Select_singleItemSelected: '1 item geselecteerd',
    Select_toggleMenu: 'menu schakelen',
    Slider_maximum: 'Maximum',
    Slider_minimum: 'Minimum',
    Slider_valueOfCount: 'Waarde ${index} van ${count}',
    Switch_defaultLabel: 'Schakelaar',
    Table_sortAscending: 'Sorteer oplopend',
    Table_sortByAscending: 'Sorteer op ${column} oplopend',
    Table_sortByDescending: 'Sorteer op ${column} aflopend',
    Table_sortDescending: 'Sorteer aflopend',
    Tabs_moreTabs: 'Meer tabbladen',
    Tag_add: '${label} toevoegen',
    Tag_dismiss: 'Sluit ${label}',
    Tree_checkboxHint: 'Selecteerbaar, druk op Tab om het selectievakje te focussen.',
    Tree_loading: 'Bezig met laden…',
    Tree_renameInputLabel: 'Nieuwe naam',
    Tree_reorderHint: 'Druk op Control Shift D om te verplaatsen.',
};

export const nlNL: LocaleConfig = {
    translationStrings: translations,
    dateLocale,
    lang: 'nl-NL',
};
