import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { conferirAcessibilidade } from './axe';
import { LoginScreen, type LoginScreenProps } from './LoginScreen';

function respostaFalsa(status: number) {
    return vi.fn().mockResolvedValue(new Response(null, { status }));
}

function renderizar(extra: Partial<LoginScreenProps> = {}) {
    const aoEntrar = vi.fn();
    const utils = render(
        <LoginScreen
            logo="/marca.svg"
            nomeProduto="Colibri Delivery Admin"
            api={{ url: '/api/sessao' }}
            hrefSucesso="/inicio"
            aoEntrar={aoEntrar}
            {...extra}
        />,
    );
    return { ...utils, aoEntrar };
}

const email = () => screen.getByLabelText('E-mail') as HTMLInputElement;
const senha = () => screen.getByLabelText('Senha') as HTMLInputElement;
const entrar = () => screen.getByRole('button', { name: /Entr/ });

async function preencherEEnviar(valorEmail = 'julia@colibri.com.br', valorSenha = 'segredo-forte') {
    await userEvent.type(email(), valorEmail);
    await userEvent.type(senha(), valorSenha);
    await userEvent.click(entrar());
}

afterEach(() => {
    vi.unstubAllGlobals();
});

describe('LoginScreen', () => {
    it('segue a anatomia da tela de entrada do kit, com a marca do app', () => {
        const { container } = renderizar();
        const area = container.querySelector('.cm-login > main.cm-login__area');
        expect(area).not.toBeNull();
        const marca = area?.querySelector('.cm-login__brand');
        expect(marca?.querySelector('img')?.getAttribute('src')).toBe('/marca.svg');
        expect(marca?.querySelector('img')?.getAttribute('alt')).toBe('');
        expect(marca?.textContent).toBe('Colibri Delivery Admin');
        const cartao = screen.getByRole('form', { name: 'Entrar' });
        expect(cartao.className).toBe('cm-panel cm-form cm-login__card');
        expect(screen.getByRole('heading', { level: 1, name: 'Entrar' }).className).toBe('cm-login__title');
        expect(entrar().className).toBe('cm-btn cm-btn--primary cm-login__submit');
        expect(entrar().getAttribute('type')).toBe('submit');
        expect(email().getAttribute('autocomplete')).toBe('username');
        expect(email().type).toBe('email');
        expect(senha().getAttribute('autocomplete')).toBe('current-password');
        expect(senha().type).toBe('password');
        const olho = screen.getByRole('button', { name: 'Mostrar senha' });
        expect(olho.getAttribute('aria-controls')).toBe(senha().id);
        expect(senha().parentElement?.className).toBe('cm-input-group cr-senha');
    });

    it('foca o e-mail ao abrir; com e-mail inicial, foca a senha', () => {
        const { unmount } = renderizar();
        expect(document.activeElement).toBe(email());
        unmount();
        renderizar({ emailInicial: 'julia@colibri.com.br' });
        expect(email().value).toBe('julia@colibri.com.br');
        expect(document.activeElement).toBe(senha());
    });

    it('campos vazios mostram o erro no campo, focam o 1º e não chamam a API', async () => {
        const fetch = respostaFalsa(204);
        vi.stubGlobal('fetch', fetch);
        renderizar();
        await userEvent.click(entrar());
        expect(fetch).not.toHaveBeenCalled();
        expect(email().getAttribute('aria-invalid')).toBe('true');
        expect(screen.getByText('Informe o e-mail.')).toBeTruthy();
        expect(screen.getByText('Informe a senha.')).toBeTruthy();
        expect(document.activeElement).toBe(email());

        await userEvent.type(email(), 'julia@colibri.com.br');
        await userEvent.click(entrar());
        expect(screen.queryByText('Informe o e-mail.')).toBeNull();
        expect(document.activeElement).toBe(senha());
        expect(fetch).not.toHaveBeenCalled();
    });

    it('envia e-mail e senha em JSON à URL do app e, com 2xx, vai ao destino', async () => {
        const fetch = respostaFalsa(204);
        vi.stubGlobal('fetch', fetch);
        const { aoEntrar } = renderizar({ api: { url: '/api/sessao', cabecalhos: { 'X-CSRF': 'abc' } } });
        await preencherEEnviar('  julia@colibri.com.br ');
        await waitFor(() => expect(aoEntrar).toHaveBeenCalledWith('/inicio'));
        const [url, opcoes] = fetch.mock.calls[0] as [string, RequestInit];
        expect(url).toBe('/api/sessao');
        expect(opcoes.method).toBe('POST');
        expect(opcoes.credentials).toBe('same-origin');
        expect(opcoes.headers).toEqual({
            'Content-Type': 'application/json',
            Accept: 'application/json',
            'X-CSRF': 'abc',
        });
        expect(JSON.parse(opcoes.body as string)).toEqual({ email: 'julia@colibri.com.br', senha: 'segredo-forte' });
        // Até a página nova abrir, o botão fica desabilitado.
        expect(entrar().textContent).toBe('Entrando…');
        expect((entrar() as HTMLButtonElement).disabled).toBe(true);
    });

    it('credencial recusada: aviso urgente, os 2 campos inválidos, senha limpa e com o foco', async () => {
        vi.stubGlobal('fetch', respostaFalsa(401));
        const { aoEntrar } = renderizar();
        await preencherEEnviar();
        const aviso = await screen.findByRole('alert');
        expect(aviso.className).toBe('cm-notice cm-notice--danger cm-notice--block');
        expect(aviso.textContent).toBe('E-mail ou senha incorretos.');
        expect(email().getAttribute('aria-invalid')).toBe('true');
        expect(senha().getAttribute('aria-invalid')).toBe('true');
        expect(email().closest('.cm-field')?.className).toBe('cm-field is-invalid');
        expect(senha().value).toBe('');
        expect(document.activeElement).toBe(senha());
        expect(entrar().textContent).toBe('Entrar');
        expect(aoEntrar).not.toHaveBeenCalled();
    });

    it.each([
        [429, 'Muitas tentativas seguidas. Aguarde alguns minutos e tente de novo.'],
        [500, 'Não foi possível entrar agora. Tente de novo em instantes.'],
        [503, 'Não foi possível entrar agora. Tente de novo em instantes.'],
    ])('status %i mostra o aviso certo e mantém a senha', async (status, texto) => {
        vi.stubGlobal('fetch', respostaFalsa(status));
        renderizar();
        await preencherEEnviar();
        expect((await screen.findByRole('alert')).textContent).toBe(texto);
        expect(senha().value).toBe('segredo-forte');
        expect(senha().getAttribute('aria-invalid')).toBeNull();
    });

    it('falha de rede mostra o aviso de indisponível', async () => {
        vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
        renderizar();
        await preencherEEnviar();
        expect((await screen.findByRole('alert')).textContent).toBe(
            'Não foi possível entrar agora. Tente de novo em instantes.',
        );
    });

    it('nova tentativa limpa o aviso anterior', async () => {
        const fetch = vi
            .fn()
            .mockResolvedValueOnce(new Response(null, { status: 401 }))
            .mockResolvedValueOnce(new Response(null, { status: 200 }));
        vi.stubGlobal('fetch', fetch);
        const { aoEntrar } = renderizar();
        await preencherEEnviar();
        await screen.findByRole('alert');
        await userEvent.type(senha(), 'a-senha-certa');
        await userEvent.click(entrar());
        await waitFor(() => expect(aoEntrar).toHaveBeenCalledOnce());
        expect(screen.queryByRole('alert')).toBeNull();
    });

    it('os textos vêm por props, sobre os padrões', () => {
        renderizar({ textos: { titulo: 'Sign in', email: 'Email', entrar: 'Sign in' } });
        expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Sign in');
        expect(screen.getByLabelText('Email')).toBeTruthy();
        expect(screen.getByLabelText('Senha')).toBeTruthy();
    });

    it('não tem violação critical nem serious do axe, vazia e com a credencial recusada', async () => {
        vi.stubGlobal('fetch', respostaFalsa(401));
        const { container } = renderizar();
        await conferirAcessibilidade(container);
        await preencherEEnviar();
        await screen.findByRole('alert');
        await conferirAcessibilidade(container);
    });
});
