/* (c) Copyright Frontify Ltd., all rights reserved. */

import { fr as dateLocale } from 'date-fns/locale';

import { type LocaleConfig } from './types';

const translations = {
    AssetInput_browse: 'Parcourir',
    AssetInput_upload: 'Téléverser',
    Badge_dismiss: 'Fermer ${label}',
    Card_deselect: 'Désélectionner',
    Card_select: 'Sélectionner',
    ColorPicker_blueChannel: 'Canal de couleur bleu',
    ColorPicker_greenChannel: 'Canal de couleur vert',
    ColorPicker_hexInvalid:
        'Code hexadécimal non valide. Utilisez 3 ou 6 caractères de 0 à 9 et de A à F, comme 1A2B3C.',
    ColorPicker_hexValue: 'Valeur de couleur hexadécimale',
    ColorPicker_opacity: 'Opacité de la couleur',
    ColorPicker_redChannel: 'Canal de couleur rouge',
    ColorPicker_selectColor: 'Sélectionner une couleur',
    ColorPicker_selectFormat: 'Sélectionner un format de couleur',
    DatePicker_selectDate: 'Sélectionner une date',
    Dialog_close: 'Fermer',
    Flyout_close: 'Fermer',
    Notice_dismiss: "Fermer l'avis",
    Select_additionalItemsSelected: '${count} éléments additionnels sélectionnés',
    Select_clear: 'effacer la saisie',
    Select_error: 'Erreur',
    Select_mixed: 'Mixtes',
    Select_mixedCount: '${count} mixtes',
    Select_multipleItemsSelected: '${count} éléments sélectionnés',
    Select_selectedCount: '${count} sélectionné: ${items}',
    Select_selectedItemsCount: '${count} sélectionnés',
    Select_singleItemSelected: '1 élément sélectionné',
    Select_toggleMenu: 'basculer le menu',
    Slider_maximum: 'Maximum',
    Slider_minimum: 'Minimum',
    Slider_valueOfCount: 'Valeur ${index} sur ${count}',
    Switch_defaultLabel: 'Interrupteur',
    Table_sortAscending: 'Trier par ordre croissant',
    Table_sortByAscending: 'Trier par ${column} croissant',
    Table_sortByDescending: 'Trier par ${column} décroissant',
    Table_sortDescending: 'Trier par ordre décroissant',
    Tabs_moreTabs: "Plus d'onglets",
    Tag_add: 'Ajouter ${label}',
    Tag_dismiss: 'Fermer ${label}',
    Tree_checkboxHint: 'Sélectionnable, appuyez sur Tab pour mettre la case à cocher au focus.',
    Tree_loading: 'Chargement…',
    Tree_renameInputLabel: 'Nouveau nom',
    Tree_reorderHint: 'Appuyez sur Contrôle Maj D pour déplacer.',
};

export const frFR: LocaleConfig = {
    translationStrings: translations,
    dateLocale,
    lang: 'fr-FR',
};
