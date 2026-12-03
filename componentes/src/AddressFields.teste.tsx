import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import {
    AddressFields,
    ENDERECO_VAZIO,
    UFS,
    type AddressFieldsProps,
    type EnderecoDoFormulario,
} from './AddressFields';
import { conferirAcessibilidade } from './axe';

function Formulario(
    props: Omit<AddressFieldsProps, 'valor' | 'aoMudar'> & { aoMudar?: (v: EnderecoDoFormulario) => void },
) {
    const [valor, setValor] = useState(ENDERECO_VAZIO);
    return (
        <AddressFields
            {...props}
            valor={valor}
            aoMudar={(novo) => {
                setValor(novo);
                props.aoMudar?.(novo);
            }}
        />
    );
}

describe('AddressFields', () => {
    it('tem os campos do Endereco do contrato, em três linhas, com o CEP mascarado', async () => {
        const aoMudar = vi.fn();
        const { container } = render(<Formulario aoMudar={aoMudar} />);
        const linhas = container.querySelectorAll('.cr-endereco > .cm-form-row');
        const rotulos = Array.from(linhas).map((linha) =>
            Array.from(linha.querySelectorAll('.cm-field__label')).map((r) => r.textContent),
        );
        expect(rotulos).toEqual([
            ['CEP', 'Logradouro'],
            ['Número', 'Complemento (opcional)'],
            ['Bairro', 'Cidade', 'UF'],
        ]);

        await userEvent.type(screen.getByLabelText('CEP'), '01419001');
        expect(screen.getByLabelText<HTMLInputElement>('CEP').value).toBe('01419-001');
        await userEvent.type(screen.getByLabelText('Logradouro'), 'Alameda Lorena');
        await userEvent.type(screen.getByLabelText('Número'), '1200');
        await userEvent.type(screen.getByLabelText('Bairro'), 'Jardins');
        await userEvent.type(screen.getByLabelText('Cidade'), 'São Paulo');
        await userEvent.selectOptions(screen.getByLabelText('UF'), 'SP');
        expect(aoMudar).toHaveBeenLastCalledWith({
            cep: '01419001',
            logradouro: 'Alameda Lorena',
            numero: '1200',
            complemento: '',
            bairro: 'Jardins',
            cidade: 'São Paulo',
            uf: 'SP',
        });
    });

    it('a UF começa sem escolha e lista as 27 unidades', () => {
        render(<Formulario />);
        const opcoes = Array.from(screen.getByLabelText<HTMLSelectElement>('UF').options).map((o) => o.value);
        expect(opcoes).toEqual(['', ...UFS]);
        expect(UFS).toHaveLength(27);
    });

    it('os campos de texto têm o tamanho máximo do contrato e o autocomplete do navegador', () => {
        render(<Formulario />);
        expect(screen.getByLabelText('Logradouro').getAttribute('maxlength')).toBe('120');
        expect(screen.getByLabelText('Logradouro').getAttribute('autocomplete')).toBe('address-line1');
        expect(screen.getByLabelText('Número').getAttribute('maxlength')).toBe('10');
        expect(screen.getByLabelText('Complemento (opcional)').getAttribute('maxlength')).toBe('60');
        expect(screen.getByLabelText('Cidade').getAttribute('autocomplete')).toBe('address-level2');
        expect(screen.getByLabelText('UF').getAttribute('autocomplete')).toBe('address-level1');
    });

    it('mostra o erro de cada campo e marca o campo como inválido', () => {
        render(<Formulario erros={{ cep: 'Informe o CEP.', uf: 'Escolha a UF.' }} />);
        const cep = screen.getByLabelText('CEP');
        expect(cep.getAttribute('aria-invalid')).toBe('true');
        expect(document.getElementById(cep.getAttribute('aria-describedby') ?? '')?.textContent).toBe('Informe o CEP.');
        expect(screen.getByLabelText('UF').getAttribute('aria-invalid')).toBe('true');
        expect(screen.getByLabelText('Logradouro').getAttribute('aria-invalid')).toBeNull();
    });

    it('com legenda, fica num fieldset; com textos, troca os rótulos', () => {
        render(<Formulario legenda="Address" textos={{ cep: 'ZIP code', escolherUf: 'Choose' }} />);
        expect(screen.getByRole('group', { name: 'Address' }).className).toBe('cm-fieldset');
        expect(screen.getByLabelText('ZIP code')).toBeTruthy();
        expect(screen.getByLabelText<HTMLSelectElement>('UF').options[0]?.textContent).toBe('Choose');
    });

    it('desabilitado, todos os campos ficam desabilitados', () => {
        const { container } = render(<Formulario desabilitado />);
        const controles = container.querySelectorAll<HTMLInputElement | HTMLSelectElement>('input, select');
        expect(controles).toHaveLength(7);
        expect(Array.from(controles).every((c) => c.disabled)).toBe(true);
    });

    it('não tem violação critical nem serious do axe', async () => {
        const { container } = render(<Formulario legenda="Endereço" erros={{ cep: 'Informe o CEP.' }} />);
        await conferirAcessibilidade(container);
    });
});
