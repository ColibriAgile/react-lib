import type { ReactNode } from 'react';

import { Field, Fieldset, FormRow, Input, Select } from './Form';
import { CepInput } from './MaskedInputs';

/**
 * Endereço no formulário: os campos do `Endereco` dos contratos, todos como texto. O CEP fica com os 8 dígitos e o
 * complemento vazio vira `null` no envio. Latitude e longitude não são digitadas.
 */
export interface EnderecoDoFormulario {
    cep: string;
    logradouro: string;
    numero: string;
    complemento: string;
    bairro: string;
    cidade: string;
    uf: string;
}

export type CampoDoEndereco = keyof EnderecoDoFormulario;

export const ENDERECO_VAZIO: EnderecoDoFormulario = {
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
] as const;

export interface TextosEndereco {
    cep: string;
    logradouro: string;
    numero: string;
    complemento: string;
    bairro: string;
    cidade: string;
    uf: string;
    /** Primeira opção da UF, sem valor. */
    escolherUf: string;
}

export const TEXTOS_ENDERECO_PADRAO: TextosEndereco = {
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
const MAXIMOS: Record<Exclude<CampoDoEndereco, 'cep' | 'uf'>, number> = {
    logradouro: 120,
    numero: 10,
    complemento: 60,
    bairro: 60,
    cidade: 60,
};

export interface AddressFieldsProps {
    valor: EnderecoDoFormulario;
    aoMudar: (valor: EnderecoDoFormulario) => void;
    /** Erro de cada campo, já no texto que a pessoa lê (ex.: "Informe o CEP."). */
    erros?: Partial<Record<CampoDoEndereco, string>>;
    /** Com legenda, os campos ficam num `Fieldset`; sem ela, o app põe o título que quiser em volta. */
    legenda?: string;
    /** Rótulos de outro idioma; o que faltar fica em pt-BR. */
    textos?: Partial<TextosEndereco>;
    desabilitado?: boolean;
}

/**
 * Campos do endereço da loja, iguais no admin e no portal: CEP e logradouro; número e complemento; bairro, cidade e UF.
 * Cada linha é um `FormRow`, que empilha na tela estreita. O componente é controlado: o app guarda o valor e valida.
 */
export function AddressFields({ valor, aoMudar, erros, legenda, textos, desabilitado = false }: AddressFieldsProps) {
    const t = { ...TEXTOS_ENDERECO_PADRAO, ...textos };

    function mudar(campo: CampoDoEndereco, texto: string) {
        aoMudar({ ...valor, [campo]: texto });
    }

    function campoDeTexto(campo: keyof typeof MAXIMOS, autoComplete?: string) {
        return (
            <Field rotulo={t[campo]} erro={erros?.[campo]}>
                {(controle) => (
                    <Input
                        {...controle}
                        value={valor[campo]}
                        onChange={(evento) => mudar(campo, evento.target.value)}
                        maxLength={MAXIMOS[campo]}
                        autoComplete={autoComplete}
                        disabled={desabilitado}
                    />
                )}
            </Field>
        );
    }

    const campos: ReactNode = (
        <div className="cr-endereco">
            <FormRow>
                <Field rotulo={t.cep} erro={erros?.cep}>
                    {(controle) => (
                        <CepInput
                            {...controle}
                            valor={valor.cep}
                            aoMudar={(cep) => mudar('cep', cep)}
                            disabled={desabilitado}
                        />
                    )}
                </Field>
                {campoDeTexto('logradouro', 'address-line1')}
            </FormRow>
            <FormRow>
                {campoDeTexto('numero')}
                {campoDeTexto('complemento', 'address-line2')}
            </FormRow>
            <FormRow>
                {campoDeTexto('bairro')}
                {campoDeTexto('cidade', 'address-level2')}
                <Field rotulo={t.uf} erro={erros?.uf}>
                    {(controle) => (
                        <Select
                            {...controle}
                            value={valor.uf}
                            onChange={(evento) => mudar('uf', evento.target.value)}
                            autoComplete="address-level1"
                            disabled={desabilitado}
                        >
                            <option value="">{t.escolherUf}</option>
                            {UFS.map((uf) => (
                                <option key={uf} value={uf}>
                                    {uf}
                                </option>
                            ))}
                        </Select>
                    )}
                </Field>
            </FormRow>
        </div>
    );

    return legenda ? <Fieldset legenda={legenda}>{campos}</Fieldset> : campos;
}
