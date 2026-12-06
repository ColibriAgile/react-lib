import { act, render, renderHook, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ChangeEvent } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { useFormulario } from './useFormulario';

function Formulario({ aoValidar, desabilitado = false }: { aoValidar: () => void; desabilitado?: boolean }) {
    const f = useFormulario({ nome: '', email: '' }, { mensagens: { obrigatorio: 'Preencha.' } });
    return (
        <form onSubmit={f.aoEnviar(aoValidar)} noValidate>
            <input
                name="nome"
                aria-label="Nome"
                value={String(f.valores.nome ?? '')}
                onChange={f.aoMudar}
                ref={(e) => f.registrarCampo(e, { obrigatorio: true })}
            />
            {f.temErro('nome') && <p role="alert">{f.erros.nome}</p>}
            <input
                name="email"
                aria-label="E-mail"
                disabled={desabilitado}
                value={String(f.valores.email ?? '')}
                onChange={f.aoMudar}
                ref={(e) => f.registrarCampo(e, { email: true })}
            />
            {f.temErro('email') && <p role="alert">{f.erros.email}</p>}
            <button type="submit">Enviar</button>
            <button type="button" onClick={f.limpar}>
                Limpar
            </button>
        </form>
    );
}

describe('useFormulario', () => {
    it('não envia com erro, mostra as mensagens e foca o primeiro campo com erro', async () => {
        const aoValidar = vi.fn();
        render(<Formulario aoValidar={aoValidar} />);

        await userEvent.click(screen.getByRole('button', { name: 'Enviar' }));

        expect(aoValidar).not.toHaveBeenCalled();
        const alertas = screen.getAllByRole('alert').map((a) => a.textContent);
        expect(alertas).toEqual(['Preencha.', 'E-mail inválido.']);
        expect(document.activeElement).toBe(screen.getByLabelText('Nome'));
    });

    it('envia quando tudo é válido e limpa as mensagens', async () => {
        const aoValidar = vi.fn();
        render(<Formulario aoValidar={aoValidar} />);

        await userEvent.click(screen.getByRole('button', { name: 'Enviar' }));
        await userEvent.type(screen.getByLabelText('Nome'), 'Ana');
        await userEvent.type(screen.getByLabelText('E-mail'), 'ana@colibri.com.br');
        await userEvent.click(screen.getByRole('button', { name: 'Enviar' }));

        expect(aoValidar).toHaveBeenCalledTimes(1);
        expect(screen.queryAllByRole('alert')).toHaveLength(0);
    });

    it('campo desabilitado não é validado', async () => {
        const aoValidar = vi.fn();
        render(<Formulario aoValidar={aoValidar} desabilitado />);

        await userEvent.type(screen.getByLabelText('Nome'), 'Ana');
        await userEvent.click(screen.getByRole('button', { name: 'Enviar' }));

        expect(aoValidar).toHaveBeenCalledTimes(1);
    });

    it('limpar volta aos valores iniciais e apaga os erros', async () => {
        render(<Formulario aoValidar={() => {}} />);

        await userEvent.type(screen.getByLabelText('Nome'), 'Ana');
        await userEvent.click(screen.getByRole('button', { name: 'Enviar' }));
        expect(screen.getAllByRole('alert')).toHaveLength(1);

        await userEvent.click(screen.getByRole('button', { name: 'Limpar' }));
        expect((screen.getByLabelText('Nome') as HTMLInputElement).value).toBe('');
        expect(screen.queryAllByRole('alert')).toHaveLength(0);
    });
});

describe('useFormulario, valores', () => {
    it('aoDefinir, aoMarcar e definirValores mexem nos valores', () => {
        const { result } = renderHook(() => useFormulario({ a: 1 } as Record<string, unknown>));

        act(() => result.current.aoDefinir('b', 'x'));
        act(() => result.current.definirValores({ c: true }));
        act(() => result.current.aoMarcar({ target: { name: 'd', checked: true } } as ChangeEvent<HTMLInputElement>));

        expect(result.current.valores).toEqual({ a: 1, b: 'x', c: true, d: true });
    });

    it('remover campos tira os valores sem alterar o objeto antigo', () => {
        const { result } = renderHook(() => useFormulario({ a: 1, b: 2, c: 3 } as Record<string, unknown>));
        const antes = result.current.valores;

        act(() => result.current.removerCampos(['a', 'b']));
        expect(result.current.valores).toEqual({ c: 3 });
        expect(antes).toEqual({ a: 1, b: 2, c: 3 });

        act(() => result.current.removerCampo('c'));
        expect(result.current.valores).toEqual({});

        act(() => result.current.aoDefinir('z', 1));
        act(() => result.current.removerTodosOsCampos());
        expect(result.current.valores).toEqual({});
    });
});
