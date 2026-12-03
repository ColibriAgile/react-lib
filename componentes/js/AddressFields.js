// Gerado de src/ por scripts/gerar-js.mjs. Não edite: mude o src e rode `pnpm build:js`.
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Field, Fieldset, FormRow, Input, Select } from './Form.js';
import { CepInput } from './MaskedInputs.js';
export const ENDERECO_VAZIO = {
    cep: '',
    logradouro: '',
    numero: '',
    complemento: '',
    bairro: '',
    cidade: '',
    uf: '',
};
/** As 27 unidades da federação, em ordem alfabética da sigla. */
export const UFS = [
    'AC',
    'AL',
    'AM',
    'AP',
    'BA',
    'CE',
    'DF',
    'ES',
    'GO',
    'MA',
    'MG',
    'MS',
    'MT',
    'PA',
    'PB',
    'PE',
    'PI',
    'PR',
    'RJ',
    'RN',
    'RO',
    'RR',
    'RS',
    'SC',
    'SE',
    'SP',
    'TO',
];
export const TEXTOS_ENDERECO_PADRAO = {
    cep: 'CEP',
    logradouro: 'Logradouro',
    numero: 'Número',
    complemento: 'Complemento (opcional)',
    bairro: 'Bairro',
    cidade: 'Cidade',
    uf: 'UF',
    escolherUf: 'Escolha',
};
/** Tamanho máximo de cada campo de texto, o mesmo do contrato. */
const MAXIMOS = {
    logradouro: 120,
    numero: 10,
    complemento: 60,
    bairro: 60,
    cidade: 60,
};
/**
 * Campos do endereço da loja, iguais no admin e no portal: CEP e logradouro; número e complemento; bairro, cidade e UF.
 * Cada linha é um `FormRow`, que empilha na tela estreita. O componente é controlado: o app guarda o valor e valida.
 */
export function AddressFields({ valor, aoMudar, erros, legenda, textos, desabilitado = false }) {
    const t = { ...TEXTOS_ENDERECO_PADRAO, ...textos };
    function mudar(campo, texto) {
        aoMudar({ ...valor, [campo]: texto });
    }
    function campoDeTexto(campo, autoComplete) {
        return (_jsx(Field, { rotulo: t[campo], erro: erros?.[campo], children: (controle) => (_jsx(Input, { ...controle, value: valor[campo], onChange: (evento) => mudar(campo, evento.target.value), maxLength: MAXIMOS[campo], autoComplete: autoComplete, disabled: desabilitado })) }));
    }
    const campos = (_jsxs("div", { className: "cr-endereco", children: [_jsxs(FormRow, { children: [_jsx(Field, { rotulo: t.cep, erro: erros?.cep, children: (controle) => (_jsx(CepInput, { ...controle, valor: valor.cep, aoMudar: (cep) => mudar('cep', cep), disabled: desabilitado })) }), campoDeTexto('logradouro', 'address-line1')] }), _jsxs(FormRow, { children: [campoDeTexto('numero'), campoDeTexto('complemento', 'address-line2')] }), _jsxs(FormRow, { children: [campoDeTexto('bairro'), campoDeTexto('cidade', 'address-level2'), _jsx(Field, { rotulo: t.uf, erro: erros?.uf, children: (controle) => (_jsxs(Select, { ...controle, value: valor.uf, onChange: (evento) => mudar('uf', evento.target.value), autoComplete: "address-level1", disabled: desabilitado, children: [_jsx("option", { value: "", children: t.escolherUf }), UFS.map((uf) => (_jsx("option", { value: uf, children: uf }, uf)))] })) })] })] }));
    return legenda ? _jsx(Fieldset, { legenda: legenda, children: campos }) : campos;
}
