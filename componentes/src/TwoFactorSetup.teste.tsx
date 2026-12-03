import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { conferirAcessibilidade } from './axe';
import { QrCode } from './QrCode';
import { formatarSegredo, RecoveryCodes, TwoFactorSetup } from './TwoFactorSetup';

const URI =
    'otpauth://totp/Colibri%20Delivery%20Admin:julia.prado@colibri.com.br?secret=JBSWY3DPEHPK3PXP&issuer=Colibri%20Delivery';

describe('QrCode', () => {
    it('SVG em preto e branco dentro do .cm-qr, com o rótulo para o leitor de tela', () => {
        const { container } = render(<QrCode valor={URI} rotulo="QR code para o app autenticador" />);
        const svg = screen.getByRole('img', { name: 'QR code para o app autenticador' });
        expect(svg.parentElement?.className).toBe('cm-qr');
        expect(svg.getAttribute('width')).toBe('176');
        expect(container.querySelector('rect')?.getAttribute('fill')).toBe('#fff');
        expect(container.querySelector('path')?.getAttribute('fill')).toBe('#000');
    });

    it('a zona de silêncio tem a margem pedida, e o mesmo valor gera o mesmo código', () => {
        const { container, rerender } = render(<QrCode valor="abc" rotulo="QR" margem={4} />);
        const primeiro = container.querySelector('path')?.getAttribute('d');
        // Versão 1: 21 módulos, mais 4 de cada lado.
        expect(container.querySelector('svg')?.getAttribute('viewBox')).toBe('0 0 29 29');
        // O 1º módulo escuro é o canto do padrão de posição, logo depois da margem.
        expect(primeiro?.startsWith('M4 4h1v1h-1z')).toBe(true);
        rerender(<QrCode valor="abc" rotulo="QR" margem={4} />);
        expect(container.querySelector('path')?.getAttribute('d')).toBe(primeiro);
    });

    it('aceita texto com acento (UTF-8)', () => {
        const { container } = render(<QrCode valor="São Paulo — Pão de Açúcar" rotulo="QR" />);
        expect(container.querySelector('path')?.getAttribute('d')).not.toBe('');
    });
});

describe('formatarSegredo', () => {
    it.each([
        ['JBSWY3DPEHPK3PXP', 'JBSW Y3DP EHPK 3PXP'],
        ['JBSWY3DPEH', 'JBSW Y3DP EH'],
        ['JBSW Y3DP', 'JBSW Y3DP'],
    ])('%s fica %s', (segredo, formatado) => {
        expect(formatarSegredo(segredo)).toBe(formatado);
    });
});

describe('TwoFactorSetup', () => {
    it('o QR code, o segredo em grupos de 4 para copiar sem espaços e o código que confirma', async () => {
        const usuario = userEvent.setup();
        const aoConfirmar = vi.fn();
        const { container } = render(
            <TwoFactorSetup otpauthUri={URI} segredo="JBSWY3DPEHPK3PXP" aoConfirmar={aoConfirmar} />,
        );
        expect(screen.getByRole('img', { name: 'QR code para o app autenticador' })).toBeTruthy();
        expect(container.querySelector('.cm-qr__text .cm-code')?.textContent).toBe('JBSW Y3DP EHPK 3PXP');
        await usuario.click(screen.getByRole('button', { name: 'Copiar o segredo' }));
        expect(await navigator.clipboard.readText()).toBe('JBSWY3DPEHPK3PXP');
        await usuario.type(screen.getByLabelText('Código do app'), '482913{Enter}');
        expect(aoConfirmar).toHaveBeenCalledWith('482913');
    });

    it('código incompleto não chega ao app: o erro aparece e o campo recebe o foco', async () => {
        const usuario = userEvent.setup();
        const aoConfirmar = vi.fn();
        render(<TwoFactorSetup otpauthUri={URI} segredo="JBSWY3DPEHPK3PXP" aoConfirmar={aoConfirmar} />);
        await usuario.type(screen.getByLabelText('Código do app'), '4829');
        await usuario.click(screen.getByRole('button', { name: 'Ativar' }));
        expect(aoConfirmar).not.toHaveBeenCalled();
        expect(screen.getByText('Digite os 6 números do app.')).toBeTruthy();
        expect(document.activeElement).toBe(screen.getByLabelText('Código do app'));
    });

    it('o erro da API aparece acima do campo; enviando desabilita o botão', () => {
        render(
            <TwoFactorSetup
                otpauthUri={URI}
                segredo="JBSWY3DPEHPK3PXP"
                aoConfirmar={() => undefined}
                enviando
                erro="Código errado. Confira a hora do celular e tente de novo."
            />,
        );
        expect(screen.getByRole('alert').textContent).toBe('Código errado. Confira a hora do celular e tente de novo.');
        expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Ativar' }).disabled).toBe(true);
    });

    it('não tem violação critical nem serious do axe', async () => {
        const { container } = render(
            <TwoFactorSetup otpauthUri={URI} segredo="JBSWY3DPEHPK3PXP" aoConfirmar={() => undefined} />,
        );
        await conferirAcessibilidade(container);
    });
});

describe('RecoveryCodes', () => {
    const codigos = Array.from({ length: 10 }, (_, i) => `7KQ${i}-M9XD`);

    it('o aviso, os códigos e o botão que copia todos, um por linha', async () => {
        const usuario = userEvent.setup();
        render(<RecoveryCodes codigos={codigos} />);
        expect(screen.getAllByRole('status')[0]?.textContent).toContain('não aparecem de novo');
        const lista = screen.getByRole('list', { name: 'Códigos de recuperação' });
        expect(lista.querySelectorAll('li')).toHaveLength(10);
        await usuario.click(screen.getByRole('button', { name: 'Copiar os códigos' }));
        expect(await navigator.clipboard.readText()).toBe(codigos.join('\n'));
    });

    it('não tem violação critical nem serious do axe', async () => {
        const { container } = render(<RecoveryCodes codigos={codigos} />);
        await conferirAcessibilidade(container);
    });
});
