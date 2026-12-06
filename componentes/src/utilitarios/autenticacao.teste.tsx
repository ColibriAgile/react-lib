import { act, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { AuthProvider, useAuth } from './autenticacao';

interface Usuario {
    nome: string;
}

const aoEntrar = vi.fn();

function Painel() {
    const { autenticado, usuario, mostrarLogin, entrar, sair, pedirLogin } = useAuth<Usuario>();
    return (
        <>
            <p data-testid="estado">
                {autenticado ? `logado:${usuario?.nome}` : 'anonimo'}|{mostrarLogin ? 'login' : 'sem-login'}
            </p>
            <button type="button" onClick={() => entrar({ nome: 'Ana' })}>
                entrar
            </button>
            <button type="button" onClick={sair}>
                sair
            </button>
            <button type="button" onClick={() => pedirLogin(aoEntrar)}>
                pedir
            </button>
        </>
    );
}

const estado = () => screen.getByTestId('estado').textContent;
const clicar = (nome: string) => act(() => screen.getByRole('button', { name: nome }).click());

describe('AuthProvider', () => {
    it('sem provedor, o estado é anônimo e as ações não fazem nada', () => {
        render(<Painel />);
        clicar('entrar');
        expect(estado()).toBe('anonimo|sem-login');
    });

    it('entrar e sair trocam o usuário', () => {
        render(
            <AuthProvider>
                <Painel />
            </AuthProvider>,
        );
        expect(estado()).toBe('anonimo|sem-login');
        clicar('entrar');
        expect(estado()).toBe('logado:Ana|sem-login');
        clicar('sair');
        expect(estado()).toBe('anonimo|sem-login');
    });

    it('usuarioInicial já começa autenticado', () => {
        render(
            <AuthProvider usuarioInicial={{ nome: 'Beto' }}>
                <Painel />
            </AuthProvider>,
        );
        expect(estado()).toBe('logado:Beto|sem-login');
    });

    it('pedirLogin mostra o login, derruba a sessão e roda o aoEntrar uma vez depois de entrar', () => {
        aoEntrar.mockClear();
        render(
            <AuthProvider usuarioInicial={{ nome: 'Beto' }}>
                <Painel />
            </AuthProvider>,
        );
        clicar('pedir');
        expect(estado()).toBe('anonimo|login');
        expect(aoEntrar).not.toHaveBeenCalled();

        clicar('entrar');
        expect(estado()).toBe('logado:Ana|sem-login');
        expect(aoEntrar).toHaveBeenCalledTimes(1);

        clicar('sair');
        clicar('entrar');
        expect(aoEntrar).toHaveBeenCalledTimes(1);
    });

    it('sair descarta o aoEntrar pendente', () => {
        aoEntrar.mockClear();
        render(
            <AuthProvider>
                <Painel />
            </AuthProvider>,
        );
        clicar('pedir');
        clicar('sair');
        clicar('entrar');
        expect(aoEntrar).not.toHaveBeenCalled();
    });
});
