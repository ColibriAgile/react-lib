import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { conferirAcessibilidade } from './axe';
import { ChangePasswordForm } from './ChangePasswordForm';

function campo(rotulo: string) {
    return screen.getByLabelText<HTMLInputElement>(rotulo);
}

async function preencher(atual: string, nova: string, repetida: string) {
    if (atual) await userEvent.type(campo('Senha atual'), atual);
    if (nova) await userEvent.type(campo('Nova senha'), nova);
    if (repetida) await userEvent.type(campo('Repita a nova senha'), repetida);
}

describe('ChangePasswordForm', () => {
    it('envia a senha atual e a nova, com o autocomplete de cada campo', async () => {
        const aoEnviar = vi.fn();
        render(<ChangePasswordForm aoEnviar={aoEnviar} />);
        expect(campo('Senha atual').getAttribute('autocomplete')).toBe('current-password');
        expect(campo('Nova senha').getAttribute('autocomplete')).toBe('new-password');
        expect(campo('Nova senha').getAttribute('maxlength')).toBe('128');
        await preencher('antiga-123', 'uma senha bem longa', 'uma senha bem longa');
        await userEvent.click(screen.getByRole('button', { name: 'Trocar senha' }));
        expect(aoEnviar).toHaveBeenCalledWith({ senhaAtual: 'antiga-123', novaSenha: 'uma senha bem longa' });
    });

    it('a dica da nova senha diz o mínimo', () => {
        render(<ChangePasswordForm aoEnviar={() => undefined} />);
        expect(
            screen.getByText('Pelo menos 12 caracteres. Senhas que já vazaram na internet são recusadas.'),
        ).toBeTruthy();
    });

    it('nova senha curta não chega ao app; o foco vai ao 1º campo errado', async () => {
        const aoEnviar = vi.fn();
        render(<ChangePasswordForm aoEnviar={aoEnviar} />);
        await preencher('antiga-123', 'curta', 'curta');
        await userEvent.click(screen.getByRole('button', { name: 'Trocar senha' }));
        expect(aoEnviar).not.toHaveBeenCalled();
        expect(screen.getByText('A nova senha precisa de pelo menos 12 caracteres.')).toBeTruthy();
        expect(document.activeElement).toBe(campo('Nova senha'));
    });

    it('a repetição diferente e a senha atual vazia', async () => {
        const aoEnviar = vi.fn();
        render(<ChangePasswordForm aoEnviar={aoEnviar} />);
        await preencher('', 'uma senha bem longa', 'uma senha bem longe');
        await userEvent.click(screen.getByRole('button', { name: 'Trocar senha' }));
        expect(aoEnviar).not.toHaveBeenCalled();
        expect(screen.getByText('Digite a senha atual.')).toBeTruthy();
        expect(screen.getByText('As duas senhas não são iguais.')).toBeTruthy();
        expect(document.activeElement).toBe(campo('Senha atual'));
    });

    it('os erros da API aparecem nos campos; o erro sem campo, acima', () => {
        render(
            <ChangePasswordForm
                aoEnviar={() => undefined}
                erro="Não foi possível trocar a senha agora."
                erros={{ senhaAtual: 'Senha atual errada.', novaSenha: 'Esta senha já vazou. Escolha outra.' }}
            />,
        );
        expect(screen.getByRole('alert').textContent).toBe('Não foi possível trocar a senha agora.');
        expect(screen.getByText('Senha atual errada.')).toBeTruthy();
        expect(campo('Nova senha').getAttribute('aria-invalid')).toBe('true');
    });

    it('não tem violação critical nem serious do axe', async () => {
        const { container } = render(
            <ChangePasswordForm aoEnviar={() => undefined} erros={{ senhaAtual: 'Errada.' }} />,
        );
        await conferirAcessibilidade(container);
    });
});
