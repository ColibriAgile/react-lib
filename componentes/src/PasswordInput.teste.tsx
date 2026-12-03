import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { conferirAcessibilidade } from './axe';
import { Field } from './Form';
import { PasswordInput } from './PasswordInput';

function renderizar() {
    return render(
        <Field rotulo="Senha" dica="Pelo menos 12 caracteres.">
            {(controle) => <PasswordInput {...controle} rotuloMostrar="Mostrar senha" autoComplete="new-password" />}
        </Field>,
    );
}

const campo = () => screen.getByLabelText('Senha') as HTMLInputElement;
const olho = () => screen.getByRole('button', { name: 'Mostrar senha' });

describe('PasswordInput', () => {
    it('começa escondida, com o olho unido ao campo e ligado a ele', () => {
        renderizar();
        expect(campo().type).toBe('password');
        expect(campo().className).toBe('cm-input');
        expect(campo().getAttribute('autocomplete')).toBe('new-password');
        expect(campo().parentElement?.className).toBe('cm-input-group cr-senha');
        expect(olho().className).toBe('cm-btn cr-senha__olho');
        expect(olho().getAttribute('type')).toBe('button');
        expect(olho().getAttribute('aria-pressed')).toBe('false');
        expect(olho().getAttribute('aria-controls')).toBe(campo().id);
        expect(olho().getAttribute('title')).toBe('Mostrar senha');
        expect(olho().querySelector('i')?.className).toBe('bi bi-eye');
        // O Field continua ligando a dica ao campo.
        expect(document.getElementById(campo().getAttribute('aria-describedby') ?? '')?.textContent).toBe(
            'Pelo menos 12 caracteres.',
        );
    });

    it('o olho mostra e esconde a senha, sem mudar o rótulo nem o valor', async () => {
        renderizar();
        await userEvent.type(campo(), 'segredo');
        await userEvent.click(olho());
        expect(campo().type).toBe('text');
        expect(campo().value).toBe('segredo');
        expect(olho().getAttribute('aria-pressed')).toBe('true');
        expect(olho().querySelector('i')?.className).toBe('bi bi-eye-slash');
        await userEvent.click(olho());
        expect(campo().type).toBe('password');
        expect(olho().getAttribute('aria-pressed')).toBe('false');
    });

    it('não tem violação critical nem serious do axe, escondida e visível', async () => {
        const { container } = renderizar();
        await conferirAcessibilidade(container);
        await userEvent.click(olho());
        await conferirAcessibilidade(container);
    });
});
