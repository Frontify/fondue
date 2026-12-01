/* (c) Copyright Frontify Ltd., all rights reserved. */

import { pt as dateLocale } from 'date-fns/locale';

import { type LocaleConfig } from './types';

const translations = {
    AssetInput_browse: 'Procurar',
    AssetInput_upload: 'Carregar',
    Badge_dismiss: 'Fechar ${label}',
    Card_deselect: 'Desselecionar',
    Card_select: 'Selecionar',
    ColorPicker_blueChannel: 'Canal de cor azul',
    ColorPicker_greenChannel: 'Canal de cor verde',
    ColorPicker_hexInvalid: 'Código hexadecimal inválido. Use 3 ou 6 caracteres de 0 a 9 e de A a F, como 1A2B3C.',
    ColorPicker_hexValue: 'Valor de cor hexadecimal',
    ColorPicker_opacity: 'Opacidade da cor',
    ColorPicker_redChannel: 'Canal de cor vermelho',
    ColorPicker_selectColor: 'Selecionar cor',
    ColorPicker_selectFormat: 'Selecionar um formato de cor',
    DatePicker_selectDate: 'Selecionar data',
    Dialog_close: 'Fechar',
    Flyout_close: 'Fechar',
    Notice_dismiss: 'Fechar aviso',
    Select_additionalItemsSelected: '${count} items adicionais selecionados',
    Select_clear: 'limpar entrada',
    Select_error: 'Erro',
    Select_mixed: 'Mistos',
    Select_mixedCount: '${count} mistos',
    Select_multipleItemsSelected: '${count} items selecionados',
    Select_selectedCount: '${count} selecionado: ${items}',
    Select_selectedItemsCount: '${count} selecionados',
    Select_singleItemSelected: '1 item selecionado',
    Select_toggleMenu: 'alternar menu',
    Slider_maximum: 'Máximo',
    Slider_minimum: 'Mínimo',
    Slider_valueOfCount: 'Valor ${index} de ${count}',
    Switch_defaultLabel: 'Interruptor',
    Table_sortAscending: 'Ordenar ascendente',
    Table_sortByAscending: 'Ordenar por ${column} ascendente',
    Table_sortByDescending: 'Ordenar por ${column} descendente',
    Table_sortDescending: 'Ordenar descendente',
    Tabs_moreTabs: 'Mais separadores',
    Tag_add: 'Adicionar ${label}',
    Tag_dismiss: 'Fechar ${label}',
    Tree_checkboxHint: 'Selecionável, prima Tab para focar a caixa de seleção.',
    Tree_loading: 'A carregar…',
    Tree_renameInputLabel: 'Novo nome',
    Tree_reorderHint: 'Prima Control Shift D para mover.',
};

export const ptPT: LocaleConfig = {
    translationStrings: translations,
    dateLocale,
    lang: 'pt-PT',
};
