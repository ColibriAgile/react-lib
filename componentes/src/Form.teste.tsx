import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { conferirAcessibilidade } from './axe';
import { Button } from './Button';
import {
    Checkbox,
    CheckList,
    Choices,
    Field,
    Fieldset,
    FormActions,
    FormPanel,
    FormRow,
    Input,
    InputGroup,
    SearchInput,
    Select,
    Textarea,
} from './Form';

describe('Field', () => {
    it('liga o rótulo ao controle e a dica por aria-describedby', () => {
        render(
            <Field rotulo="Pedido mínimo" dica="Sem contar a taxa de entrega.">
                {(controle) => (
                    <InputGroup prefixo="R$">
                        <Input {...controle} mono defaultValue="30,00" />
                    </InputGroup>
                )}
            </Field>,
        );
        const campo = screen.getByLabelText('Pedido mínimo');
        expect(campo.className).toBe('cm-input cm-mono');
        expect(campo.getAttribute('aria-invalid')).toBeNull();
        const dica = document.getElementById(campo.getAttribute('aria-describedby') ?? '');
        expect(dica?.textContent).toBe('Sem contar a taxa de entrega.');
        expect(dica?.className).toBe('cm-field__hint');
        expect(campo.parentElement?.className).toBe('cm-input-group');
        expect(campo.previousElementSibling?.className).toBe('cm-input-addon');
    });

    it('com erro, marca aria-invalid e descreve o erro antes da dica', () => {
        render(
            <Field rotulo="Nome" dica="Como aparece no catálogo." erro="Informe o nome.">
                {(controle) => <Input {...controle} />}
            </Field>,
        );
        const campo = screen.getByLabelText('Nome');
        expect(campo.getAttribute('aria-invalid')).toBe('true');
        const ids = (campo.getAttribute('aria-describedby') ?? '').split(' ');
        expect(ids).toHaveLength(2);
        expect(document.getElementById(ids[0] ?? '')?.textContent).toBe('Informe o nome.');
        expect(document.getElementById(ids[0] ?? '')?.className).toBe('cm-field__error');
        expect(campo.closest('.cm-field')?.className).toBe('cm-field is-invalid');
    });

    it('invalido marca o campo sem texto de erro embaixo', () => {
        render(
            <Field rotulo="Senha" invalido>
                {(controle) => <Input {...controle} />}
            </Field>,
        );
        const campo = screen.getByLabelText('Senha');
        expect(campo.getAttribute('aria-invalid')).toBe('true');
        expect(campo.getAttribute('aria-describedby')).toBeNull();
        expect(campo.closest('.cm-field')?.className).toBe('cm-field is-invalid');
        expect(document.querySelector('.cm-field__error')).toBeNull();
    });

    it('sem erro, o campo não tem is-invalid', () => {
        render(<Field rotulo="Nome">{(controle) => <Input {...controle} />}</Field>);
        expect(screen.getByLabelText('Nome').closest('.cm-field')?.className).toBe('cm-field');
    });

    it('obrigatorio põe o asterisco só no visual e aria-required no controle', () => {
        render(
            <Field rotulo="Nome" obrigatorio className="cm-field--nested">
                {(controle) => <Input {...controle} />}
            </Field>,
        );
        const campo = screen.getByLabelText('Nome *');
        expect(campo.getAttribute('aria-required')).toBe('true');
        expect(document.querySelector('.cm-field__label span')?.getAttribute('aria-hidden')).toBe('true');
        expect(campo.closest('.cm-field')?.className).toBe('cm-field cm-field--nested');
    });

    it('Select e Textarea usam cm-input', () => {
        render(
            <>
                <Field rotulo="Categoria">
                    {(controle) => (
                        <Select {...controle}>
                            <option>Pizzas salgadas</option>
                        </Select>
                    )}
                </Field>
                <Field rotulo="Descrição">{(controle) => <Textarea {...controle} rows={2} />}</Field>
            </>,
        );
        expect(screen.getByLabelText('Categoria').className).toBe('cm-input');
        expect(screen.getByLabelText('Descrição').className).toBe('cm-input');
    });
});

describe('FormPanel e FormActions', () => {
    it('envia sem recarregar a página, e o rodapé agrupa os botões', async () => {
        const aoEnviar = vi.fn();
        render(
            <FormPanel aoEnviar={aoEnviar} rotulo="Pagamento">
                <FormRow>
                    <Field rotulo="Troco máximo">{(controle) => <Input {...controle} />}</Field>
                </FormRow>
                <FormActions>
                    <Button variante="secundario">Cancelar</Button>
                    <Button variante="principal" type="submit">
                        Salvar
                    </Button>
                </FormActions>
            </FormPanel>,
        );
        const formulario = screen.getByRole('form', { name: 'Pagamento' });
        expect(formulario.className).toBe('cm-panel cm-form');
        expect(formulario.querySelector('.cm-form__actions > .cm-btn-group')).not.toBeNull();
        await userEvent.click(screen.getByRole('button', { name: 'Salvar' }));
        expect(aoEnviar).toHaveBeenCalledOnce();
        fireEvent.submit(formulario);
        expect(aoEnviar).toHaveBeenCalledTimes(2);
    });

    it('Fieldset tem a legenda com a classe de título de seção', () => {
        const { container } = render(
            <Fieldset legenda="Identificação">
                <span />
            </Fieldset>,
        );
        expect(container.querySelector('fieldset.cm-fieldset > legend.cm-section__title')?.textContent).toBe(
            'Identificação',
        );
    });
});

describe('SearchInput e Checkbox', () => {
    it('a busca é um campo de busca com aria-label dentro de cm-search', () => {
        render(<SearchInput rotulo="Buscar loja" placeholder="Buscar loja ou CNPJ" />);
        const busca = screen.getByRole('searchbox', { name: 'Buscar loja' });
        expect(busca.parentElement?.className).toBe('cm-search');
    });

    it('a caixa de seleção tem o rótulo, e aninhada usa cm-check--nested', async () => {
        render(
            <CheckList>
                <Checkbox rotulo="Cartão de crédito" defaultChecked />
                <Checkbox rotulo="Só na retirada" aninhada disabled />
            </CheckList>,
        );
        expect(
            screen.getByRole('checkbox', { name: 'Cartão de crédito' }).closest('label')?.parentElement?.className,
        ).toBe('cm-check-list');
        const credito = screen.getByRole('checkbox', { name: 'Cartão de crédito' });
        expect((credito as HTMLInputElement).checked).toBe(true);
        await userEvent.click(credito);
        expect((credito as HTMLInputElement).checked).toBe(false);
        expect(screen.getByRole('checkbox', { name: 'Só na retirada' }).closest('label')?.className).toBe(
            'cm-check cm-check--nested',
        );
    });
});

describe('Choices', () => {
    function Disponibilidade() {
        const [valor, setValor] = useState<'disponivel' | 'pausado'>('disponivel');
        return (
            <Choices
                rotulo="Disponibilidade"
                opcoes={[
                    { valor: 'disponivel', titulo: 'Disponível', descricao: 'Aparece no catálogo.' },
                    { valor: 'pausado', titulo: 'Pausado hoje', descricao: 'Volta sozinho amanhã.' },
                ]}
                valor={valor}
                aoMudar={setValor}
            />
        );
    }

    it('é um grupo de rádios com a escolhida em is-active', async () => {
        render(<Disponibilidade />);
        expect(screen.getByRole('radiogroup', { name: 'Disponibilidade' }).className).toBe('cm-choices');
        const pausado = screen.getByRole('radio', { name: /Pausado hoje/ });
        expect(pausado.closest('label')?.className).toBe('cm-choice');
        await userEvent.click(pausado);
        expect((pausado as HTMLInputElement).checked).toBe(true);
        expect(pausado.closest('label')?.className).toBe('cm-choice is-active');
        expect(screen.getByRole('radio', { name: /Disponível/ }).closest('label')?.className).toBe('cm-choice');
    });

    it('não tem violação critical nem serious do axe', async () => {
        const { container } = render(
            <FormPanel aoEnviar={() => undefined} rotulo="Produto">
                <Field rotulo="Nome" erro="Informe o nome.">
                    {(controle) => <Input {...controle} />}
                </Field>
                <Disponibilidade />
                <Checkbox rotulo="Pix" />
                <SearchInput rotulo="Buscar produto" />
            </FormPanel>,
        );
        await conferirAcessibilidade(container);
    });
});
