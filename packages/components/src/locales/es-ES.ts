/* (c) Copyright Frontify Ltd., all rights reserved. */

import { es as dateLocale } from 'date-fns/locale';

import { type LocaleConfig } from './types';

const translations = {
    AssetInput_browse: 'Examinar',
    AssetInput_upload: 'Subir',
    Badge_dismiss: 'Cerrar ${label}',
    Card_deselect: 'Deseleccionar',
    Card_select: 'Seleccionar',
    ColorPicker_blueChannel: 'Canal de color azul',
    ColorPicker_greenChannel: 'Canal de color verde',
    ColorPicker_hexInvalid:
        'Código hexadecimal no válido. Usa 3 o 6 caracteres del 0 al 9 y de la A a la F, como 1A2B3C.',
    ColorPicker_hexValue: 'Valor de color hexadecimal',
    ColorPicker_opacity: 'Opacidad del color',
    ColorPicker_redChannel: 'Canal de color rojo',
    ColorPicker_selectColor: 'Seleccionar color',
    ColorPicker_selectFormat: 'Seleccionar un formato de color',
    DatePicker_selectDate: 'Seleccionar fecha',
    Dialog_close: 'Cerrar',
    Flyout_close: 'Cerrar',
    Notice_dismiss: 'Cerrar aviso',
    Select_additionalItemsSelected: '${count} elementos adicionales seleccionados',
    Select_clear: 'borrar entrada',
    Select_error: 'Error de selección',
    Select_mixed: 'Mixtos',
    Select_mixedCount: '${count} mixtos',
    Select_multipleItemsSelected: '${count} elementos seleccionados',
    Select_selectedCount: '${count} seleccionado: ${items}',
    Select_selectedItemsCount: '${count} seleccionados',
    Select_singleItemSelected: '1 elemento seleccionado',
    Select_toggleMenu: 'alternar menú',
    Slider_maximum: 'Máximo',
    Slider_minimum: 'Mínimo',
    Slider_valueOfCount: 'Valor ${index} de ${count}',
    Switch_defaultLabel: 'Interruptor',
    Table_sortAscending: 'Ordenar ascendente',
    Table_sortByAscending: 'Ordenar por ${column} ascendente',
    Table_sortByDescending: 'Ordenar por ${column} descendente',
    Table_sortDescending: 'Ordenar descendente',
    Tabs_moreTabs: 'Más pestañas',
    Tag_add: 'Añadir ${label}',
    Tag_dismiss: 'Cerrar ${label}',
    Tree_checkboxHint: 'Seleccionable, presione Tab para enfocar la casilla.',
    Tree_loading: 'Cargando…',
    Tree_renameInputLabel: 'Nuevo nombre',
    Tree_reorderHint: 'Presione Control Mayús D para mover.',
};

export const esES: LocaleConfig = {
    translationStrings: translations,
    dateLocale,
    lang: 'es-ES',
};
