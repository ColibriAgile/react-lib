import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { LinkDoCartaoProps } from './Cards';
import { ErrorCard, type ErrorCardProps } from './ErrorCard';
import { conferirAcessibilidade } from './axe';

const props: ErrorCardProps = {
    tipo: 'naoEncontrada',
    titulo: 'Página não encontrada',
    texto: 'O endereço não existe ou mudou.',
    voltar: { rotulo: 'Voltar ao início', href: '/inicio' },
};

describe('ErrorCard', () => {
    it('é o cartão de erro do kit, anunciado como alerta, com o título em h2', () => {
        render(<ErrorCard {...props} />);
        const cartao = screen.getByRole('alert');
        expect(cartao.className).toBe('cm-panel cm-login__card cm-error');
        const titulo = within(cartao).getByRole('heading', { level: 2 });
        expect(titulo.textContent).toBe('Página não encontrada');
        expect(titulo.className).toBe('cm-login__title');
        expect(cartao.querySelector('p.cm-login__text')?.textContent).toBe('O endereço não existe ou mudou.');
        const voltar = within(cartao).getByRole('link', { name: 'Voltar ao início' });
        expect(voltar.getAttribute('href')).toBe('/inicio');
        expect(voltar.className).toBe('cm-btn cm-error__back');
    });

    it.each([
        ['naoEncontrada', 'bi bi-signpost-split cm-error__icon'],
        ['erro', 'bi bi-exclamation-triangle cm-error__icon'],
    ] as const)('o tipo %s usa o ícone do kit', (tipo, classe) => {
        render(<ErrorCard {...props} tipo={tipo} />);
        const icone = screen.getByRole('alert').querySelector('i');
        expect(icone?.className).toBe(classe);
        expect(icone?.getAttribute('aria-hidden')).toBe('true');
    });

    it('aceita o nível 3 no título', () => {
        render(<ErrorCard {...props} nivel={3} />);
        expect(screen.getByRole('heading', { level: 3 }).textContent).toBe('Página não encontrada');
    });

    it('com o link do app, o botão de volta usa o componente dele', () => {
        function LinkDoApp({ children, ...resto }: LinkDoCartaoProps) {
            return (
                <a data-link-do-app="" {...resto}>
                    {children}
                </a>
            );
        }
        render(<ErrorCard {...props} link={LinkDoApp} />);
        const voltar = screen.getByRole('link', { name: 'Voltar ao início' });
        expect(voltar.hasAttribute('data-link-do-app')).toBe(true);
        expect(voltar.className).toBe('cm-btn cm-error__back');
        expect(voltar.getAttribute('href')).toBe('/inicio');
    });

    it('não tem violação critical nem serious do axe', async () => {
        const { container } = render(<ErrorCard {...props} tipo="erro" />);
        await conferirAcessibilidade(container);
    });
});
