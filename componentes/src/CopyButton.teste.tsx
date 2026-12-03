import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { conferirAcessibilidade } from './axe';
import { CopyableCode, CopyButton } from './CopyButton';

describe('CopyButton', () => {
    it('copia o texto, mostra "Copiado" e anuncia ao leitor de tela', async () => {
        const usuario = userEvent.setup();
        const aoCopiar = vi.fn();
        render(<CopyButton texto="JBSWY3DPEHPK3PXP" aoCopiar={aoCopiar} />);
        await usuario.click(screen.getByRole('button', { name: 'Copiar' }));
        expect(await navigator.clipboard.readText()).toBe('JBSWY3DPEHPK3PXP');
        expect(screen.getByRole('button').textContent).toBe('Copiado');
        expect(screen.getByRole('status').textContent).toBe('Copiado');
        expect(aoCopiar).toHaveBeenCalledOnce();
    });

    it('volta a "Copiar" depois de 2 segundos', async () => {
        const usuario = userEvent.setup();
        render(<CopyButton texto="abc" textos={{ copiar: 'Copiar o segredo' }} />);
        await usuario.click(screen.getByRole('button', { name: 'Copiar o segredo' }));
        expect(screen.getByRole('button').textContent).toBe('Copiado');
        await waitFor(() => expect(screen.getByRole('button').textContent).toBe('Copiar o segredo'), {
            timeout: 3000,
        });
        expect(screen.getByRole('status').textContent).toBe('');
    });

    it('sem acesso à área de transferência, diz para copiar à mão', async () => {
        const usuario = userEvent.setup();
        vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('negado'));
        render(<CopyButton texto="abc" />);
        await usuario.click(screen.getByRole('button', { name: 'Copiar' }));
        expect(screen.getByRole('button').textContent).toBe('Selecione e copie');
    });

    it('como ícone, o rótulo vai no aria-label e no title', async () => {
        const usuario = userEvent.setup();
        render(<CopyButton texto="abc" variante="icone" textos={{ copiar: 'Copiar o endereço' }} />);
        const botao = screen.getByRole('button', { name: 'Copiar o endereço' });
        expect(botao.className).toBe('cm-icon-btn');
        await usuario.click(botao);
        expect(botao.getAttribute('aria-label')).toBe('Copiado');
        expect(botao.getAttribute('title')).toBe('Copiado');
    });
});

describe('CopyableCode', () => {
    it('mostra o valor e copia o texto sem formatação', async () => {
        const usuario = userEvent.setup();
        const { container } = render(<CopyableCode valor="JBSW Y3DP EHPK 3PXP" copiar="JBSWY3DPEHPK3PXP" />);
        expect(container.querySelector('.cr-copiavel > code.cm-code')?.textContent).toBe('JBSW Y3DP EHPK 3PXP');
        await usuario.click(screen.getByRole('button', { name: 'Copiar' }));
        expect(await navigator.clipboard.readText()).toBe('JBSWY3DPEHPK3PXP');
    });

    it('não tem violação critical nem serious do axe', async () => {
        const { container } = render(<CopyableCode valor="https://api.loja.com.br/pedidos" umaLinha />);
        await conferirAcessibilidade(container);
    });
});
