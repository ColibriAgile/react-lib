import { act, fireEvent, render, screen } from '@testing-library/react';
import { useEffect } from 'react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { vi } from 'vitest';

import { conferirAcessibilidade } from './axe';
import { ToastProvider, useToast, type UseToast } from './Toast';

let api: UseToast;

function Captura() {
    const toast = useToast();
    useEffect(() => {
        api = toast;
    }, [toast]);
    return null;
}

function montar(props: Partial<Parameters<typeof ToastProvider>[0]> = {}) {
    return render(
        <ToastProvider {...props}>
            <Captura />
        </ToastProvider>,
    );
}

describe('Toast', () => {
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    it('mostra a mensagem com os detalhes, o ícone do estado e as classes do pacote', () => {
        montar();
        act(() => {
            api.sucesso('Loja salva', { detalhes: 'Centro' });
        });
        const toast = screen.getByRole('status');
        expect(toast.className).toBe('cr-toast cr-toast--sucesso');
        expect(toast.querySelector('.cr-toast__titulo')?.textContent).toBe('Loja salva');
        expect(toast.querySelector('.cr-toast__detalhes')?.textContent).toBe('Centro');
        const icone = toast.querySelector('i');
        expect(icone?.className).toBe('bi bi-check-circle-fill');
        expect(icone?.getAttribute('aria-hidden')).toBe('true');
    });

    it.each([
        ['aviso', 'status', 'bi-exclamation-triangle-fill'],
        ['erro', 'alert', 'bi-x-octagon-fill'],
        ['info', 'status', 'bi-info-circle-fill'],
    ] as const)('o estado %s anuncia como %s e usa o ícone %s', (tom, papel, icone) => {
        montar();
        act(() => {
            api[tom]('Mensagem');
        });
        const toast = screen.getByRole(papel);
        expect(toast.className).toBe(`cr-toast cr-toast--${tom}`);
        expect(toast.querySelector('i')?.className).toBe(`bi ${icone}`);
    });

    it('sucesso some em 6 s; o erro fica até fechar', () => {
        montar();
        act(() => {
            api.sucesso('Salvo');
            api.erro('Falhou');
        });
        expect(screen.getByRole('status')).toBeTruthy();
        expect(screen.getByRole('alert')).toBeTruthy();
        act(() => {
            vi.advanceTimersByTime(6000);
        });
        expect(screen.queryByText('Salvo')).toBeNull();
        expect(screen.getByText('Falhou')).toBeTruthy();
        act(() => {
            vi.advanceTimersByTime(60_000);
        });
        expect(screen.getByText('Falhou')).toBeTruthy();
    });

    it('a duração pode ser trocada por toast, e null fica até fechar', () => {
        montar();
        act(() => {
            api.info('Rápido', { duracao: 1000 });
            api.info('Fixo', { duracao: null });
        });
        act(() => {
            vi.advanceTimersByTime(1000);
        });
        expect(screen.queryByText('Rápido')).toBeNull();
        expect(screen.getByText('Fixo')).toBeTruthy();
    });

    it('o botão de fechar tem o rótulo dos textos e fecha o toast', () => {
        montar({ textos: { fechar: 'Dispensar' } });
        act(() => {
            api.erro('Falhou');
        });
        const fechar = screen.getByRole('button', { name: 'Dispensar' });
        expect(fechar.getAttribute('title')).toBe('Dispensar');
        fireEvent.click(fechar);
        expect(screen.queryByText('Falhou')).toBeNull();
    });

    it('o rótulo padrão do fechar é "Fechar"', () => {
        montar();
        act(() => {
            api.erro('Falhou');
        });
        expect(screen.getByRole('button', { name: 'Fechar' })).toBeTruthy();
    });

    it('o tempo para enquanto o mouse está sobre o toast', () => {
        montar();
        act(() => {
            api.sucesso('Lendo');
        });
        const toast = screen.getByRole('status');
        fireEvent.mouseEnter(toast);
        act(() => {
            vi.advanceTimersByTime(20_000);
        });
        expect(screen.getByText('Lendo')).toBeTruthy();
        fireEvent.mouseLeave(toast);
        act(() => {
            vi.advanceTimersByTime(6000);
        });
        expect(screen.queryByText('Lendo')).toBeNull();
    });

    it('mostra no máximo `maximo` toasts, dispensando o mais antigo', () => {
        montar({ maximo: 2 });
        act(() => {
            api.info('Um', { duracao: null });
            api.info('Dois', { duracao: null });
            api.info('Três', { duracao: null });
        });
        expect(screen.queryByText('Um')).toBeNull();
        expect(screen.getByText('Dois')).toBeTruthy();
        expect(screen.getByText('Três')).toBeTruthy();
    });

    it('fechar(id) e limpar() fecham', () => {
        montar();
        let id = 0;
        act(() => {
            id = api.info('A', { duracao: null });
            api.info('B', { duracao: null });
        });
        act(() => api.fechar(id));
        expect(screen.queryByText('A')).toBeNull();
        expect(screen.getByText('B')).toBeTruthy();
        act(() => api.limpar());
        expect(screen.queryByText('B')).toBeNull();
    });

    it('useToast fora do provider avisa com um erro claro', () => {
        const erro = vi.spyOn(console, 'error').mockImplementation(() => undefined);
        expect(() => render(<Captura />)).toThrow('useToast só funciona dentro do ToastProvider.');
        erro.mockRestore();
    });

    it('não tem violação do axe, com os quatro estados', async () => {
        vi.useRealTimers();
        const { container } = montar();
        act(() => {
            api.sucesso('Salvo', { detalhes: 'Centro' });
            api.aviso('Atenção');
            api.erro('Falhou');
            api.info('Aviso');
        });
        await conferirAcessibilidade(container.ownerDocument.body);
    });
});
