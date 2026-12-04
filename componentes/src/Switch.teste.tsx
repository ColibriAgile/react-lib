import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { conferirAcessibilidade } from './axe';
import { Switch, SwitchField } from './Switch';

describe('Switch', () => {
    it('monta a chave do kit com role switch e o estado escrito ao lado', () => {
        const { container } = render(<Switch rotulo="Aceitar pedidos" defaultChecked />);
        const rotulo = container.querySelector('label');
        const chave = screen.getByRole('switch', { name: 'Aceitar pedidos' });
        expect(rotulo?.className).toBe('cm-switch');
        expect(chave.getAttribute('type')).toBe('checkbox');
        expect(chave.getAttribute('aria-checked')).toBe('true');
        const texto = container.querySelector('span');
        expect(texto?.textContent).toBe('Sim');
        expect(texto?.getAttribute('aria-hidden')).toBe('true');
    });

    it('troca o texto ao lado quando não é controlada', async () => {
        render(<Switch rotulo="Aceitar pedidos" />);
        expect(screen.getByText('Não')).toBeTruthy();
        await userEvent.click(screen.getByRole('switch'));
        expect(screen.getByText('Sim')).toBeTruthy();
    });

    it('controlada, segue o checked e avisa pelo onChange', async () => {
        const aoMudar = vi.fn();
        function Controlada() {
            const [ligada, setLigada] = useState(false);
            return (
                <Switch
                    rotulo="Entrega"
                    checked={ligada}
                    onChange={(e) => {
                        aoMudar(e.target.checked);
                        setLigada(e.target.checked);
                    }}
                />
            );
        }
        render(<Controlada />);
        await userEvent.click(screen.getByRole('switch'));
        expect(aoMudar).toHaveBeenCalledWith(true);
        expect((screen.getByRole('switch') as HTMLInputElement).checked).toBe(true);
    });

    it('aceita os textos do contexto e desabilitada não muda', async () => {
        render(<Switch rotulo="Loja" ligado="Aberta" desligado="Fechada" disabled />);
        expect(screen.getByText('Fechada')).toBeTruthy();
        await userEvent.click(screen.getByRole('switch'));
        expect(screen.getByText('Fechada')).toBeTruthy();
    });

    it('entrega o ref ao input', () => {
        const ref = createRef<HTMLInputElement>();
        render(<Switch ref={ref} rotulo="Loja" />);
        expect(ref.current?.getAttribute('role')).toBe('switch');
    });

    it('não tem violação de acessibilidade', async () => {
        const { container } = render(<Switch rotulo="Aceitar pedidos" />);
        await conferirAcessibilidade(container);
    });
});

describe('SwitchField', () => {
    it('nomeia a chave pelo rótulo do campo e liga a dica', () => {
        const { container } = render(<SwitchField rotulo="Aceitar pedidos" dica="Desliga o cardápio." />);
        const chave = screen.getByRole('switch', { name: 'Aceitar pedidos' });
        const dica = document.getElementById(chave.getAttribute('aria-describedby') ?? '');
        expect(dica?.textContent).toBe('Desliga o cardápio.');
        expect(dica?.className).toBe('cm-field__hint');
        expect(container.firstElementChild?.className).toBe('cm-field');
        expect(container.querySelector('.cm-field__label')?.textContent).toBe('Aceitar pedidos');
    });

    it('aninhada recua o campo', () => {
        const { container } = render(<SwitchField rotulo="Imprimir" aninhada disabled />);
        expect(container.firstElementChild?.className).toBe('cm-field cm-field--nested');
    });

    it('não tem violação de acessibilidade', async () => {
        const { container } = render(<SwitchField rotulo="Aceitar pedidos" dica="Desliga o cardápio." />);
        await conferirAcessibilidade(container);
    });
});
