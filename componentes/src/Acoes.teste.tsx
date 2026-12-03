import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { conferirAcessibilidade } from './axe';
import { Button } from './Button';
import { ButtonGroup } from './ButtonGroup';
import { IconButton, IconGroup } from './IconButton';
import { ToggleGroup } from './ToggleGroup';

describe('Button: variantes novas', () => {
    it('perigoTexto usa cm-btn--danger-text, e pequeno usa cm-btn--sm', () => {
        render(
            <Button variante="perigoTexto" tamanho="pequeno">
                Excluir
            </Button>,
        );
        const botao = screen.getByRole('button', { name: 'Excluir' });
        expect(botao.className).toBe('cm-btn cm-btn--danger-text cm-btn--sm');
    });
});

describe('ButtonGroup', () => {
    it('é um grupo com cm-btn-group, e compacto acrescenta cm-btn-group--compact', () => {
        render(
            <ButtonGroup rotulo="Ações" compacto>
                <Button variante="secundario">Cancelar</Button>
                <Button variante="principal">Salvar</Button>
            </ButtonGroup>,
        );
        const grupo = screen.getByRole('group', { name: 'Ações' });
        expect(grupo.className).toBe('cm-btn-group cm-btn-group--compact');
    });
});

describe('ToggleGroup', () => {
    function Abas() {
        const [aba, setAba] = useState<'dados' | 'horarios'>('dados');
        return (
            <ToggleGroup
                rotulo="Abas da loja"
                opcoes={[
                    { valor: 'dados', rotulo: 'Dados' },
                    { valor: 'horarios', rotulo: 'Horários' },
                ]}
                valor={aba}
                aoMudar={setAba}
            />
        );
    }

    it('marca a opção ativa com is-active e aria-pressed, e troca no clique', async () => {
        render(<Abas />);
        const dados = screen.getByRole('button', { name: 'Dados' });
        const horarios = screen.getByRole('button', { name: 'Horários' });
        expect(dados.className).toBe('cm-btn cm-btn--toggle is-active');
        expect(dados.getAttribute('aria-pressed')).toBe('true');
        expect(horarios.getAttribute('aria-pressed')).toBe('false');

        await userEvent.click(horarios);
        expect(horarios.getAttribute('aria-pressed')).toBe('true');
        expect(dados.classList.contains('is-active')).toBe(false);
        expect(screen.getByRole('group', { name: 'Abas da loja' }).classList.contains('cm-btn-group--compact')).toBe(
            true,
        );
    });
});

describe('IconButton e IconGroup', () => {
    it('usa o rótulo como title e aria-label, com o ícone escondido do leitor de tela', async () => {
        const aoClicar = vi.fn();
        render(
            <IconGroup rotulo="Ações da loja Centro">
                <IconButton rotulo="Editar" icone="bi-pencil-square" onClick={aoClicar} />
                <IconButton rotulo="Excluir" icone="bi-trash3" perigo disabled />
            </IconGroup>,
        );
        const editar = screen.getByRole('button', { name: 'Editar' });
        expect(editar.getAttribute('title')).toBe('Editar');
        expect(editar.className).toBe('cm-icon-btn');
        expect(editar.querySelector('i')?.getAttribute('aria-hidden')).toBe('true');
        await userEvent.click(editar);
        expect(aoClicar).toHaveBeenCalledOnce();

        const excluir = screen.getByRole('button', { name: 'Excluir' });
        expect(excluir.className).toBe('cm-icon-btn cm-icon-btn--danger');
        expect((excluir as HTMLButtonElement).disabled).toBe(true);
        expect(screen.getByRole('group', { name: 'Ações da loja Centro' }).className).toBe('cm-icon-group');
    });

    it('não tem violação critical nem serious do axe', async () => {
        const { container } = render(
            <div>
                <ButtonGroup>
                    <Button variante="secundario">Cancelar</Button>
                    <Button variante="principal">Salvar</Button>
                </ButtonGroup>
                <IconGroup>
                    <IconButton rotulo="Editar" icone="bi-pencil-square" />
                </IconGroup>
            </div>,
        );
        await conferirAcessibilidade(container);
    });
});
