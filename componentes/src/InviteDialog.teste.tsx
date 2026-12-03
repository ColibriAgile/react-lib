import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { conferirAcessibilidade } from './axe';
import { InviteDialog, type InviteDialogProps } from './InviteDialog';

const rotulos = { rotuloConfirmar: 'Convidar', rotuloCancelar: 'Cancelar', rotuloFechar: 'Fechar' };

/** O diálogo com o botão que abre, como o app usa; `aoConfirmar` fecha o diálogo. */
function Tela(props: Partial<InviteDialogProps>) {
    const [aberto, setAberto] = useState(false);
    return (
        <>
            <button type="button" onClick={() => setAberto(true)}>
                Abrir
            </button>
            <InviteDialog
                aberto={aberto}
                titulo="Convidar operador"
                descricao="A pessoa recebe um e-mail com um link válido por 7 dias."
                dicaEmail="Só e-mails da Colibri."
                {...rotulos}
                aoCancelar={() => setAberto(false)}
                {...props}
                aoConfirmar={(convite) => {
                    props.aoConfirmar?.(convite);
                    setAberto(false);
                }}
            />
        </>
    );
}

function campo(rotulo: string) {
    return screen.getByLabelText<HTMLInputElement>(rotulo);
}

describe('InviteDialog', () => {
    it('devolve o nome e o e-mail sem os espaços das pontas', async () => {
        const aoConfirmar = vi.fn();
        render(<Tela aoConfirmar={aoConfirmar} />);
        await userEvent.click(screen.getByText('Abrir'));
        expect(document.activeElement).toBe(campo('Nome'));
        await userEvent.type(campo('Nome'), '  Tiago Ramos ');
        await userEvent.type(campo('E-mail'), ' tiago.ramos@colibri.com.br {Enter}');
        expect(aoConfirmar).toHaveBeenCalledWith({ nome: 'Tiago Ramos', email: 'tiago.ramos@colibri.com.br' });
    });

    it('confere antes de enviar e põe o foco no 1º campo errado', async () => {
        const aoConfirmar = vi.fn();
        render(<Tela aoConfirmar={aoConfirmar} />);
        await userEvent.click(screen.getByText('Abrir'));
        await userEvent.type(campo('Nome'), 'Tiago');
        await userEvent.type(campo('E-mail'), 'tiago@colibri');
        await userEvent.click(screen.getByRole('button', { name: 'Convidar' }));
        expect(aoConfirmar).not.toHaveBeenCalled();
        expect(document.activeElement).toBe(campo('E-mail'));
        expect(campo('E-mail').getAttribute('aria-invalid')).toBe('true');
        expect(screen.getByText('Escreva um e-mail completo, como nome@empresa.com.br.')).toBeTruthy();
        expect(campo('Nome').getAttribute('aria-invalid')).toBeNull();
    });

    it('os erros da API aparecem no campo; o erro sem campo, acima dos campos', async () => {
        render(<Tela erro="Esta pessoa já tem acesso." erros={{ email: 'Use um e-mail da Colibri.' }} />);
        await userEvent.click(screen.getByText('Abrir'));
        expect(screen.getByRole('alert').textContent).toBe('Esta pessoa já tem acesso.');
        expect(screen.getByText('Use um e-mail da Colibri.')).toBeTruthy();
        expect(campo('E-mail').getAttribute('aria-invalid')).toBe('true');
    });

    it('os campos a mais vêm depois do e-mail, e ao abrir de novo os campos voltam vazios', async () => {
        render(
            <Tela>
                <label>
                    Papel <select />
                </label>
            </Tela>,
        );
        await userEvent.click(screen.getByText('Abrir'));
        const rotulos = Array.from(document.querySelectorAll('.cr-campos label')).map((r) => r.textContent?.trim());
        expect(rotulos).toEqual(['Nome', 'E-mail', 'Papel']);
        await userEvent.type(campo('Nome'), 'Tiago');
        await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
        await userEvent.click(screen.getByText('Abrir'));
        expect(campo('Nome').value).toBe('');
    });

    it('enviando desabilita os campos e os botões', async () => {
        render(<Tela enviando />);
        await userEvent.click(screen.getByText('Abrir'));
        expect(campo('Nome').disabled).toBe(true);
        expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Convidar' }).disabled).toBe(true);
    });

    it('não tem violação critical nem serious do axe', async () => {
        render(<Tela erros={{ nome: 'Escreva o nome.' }} />);
        await userEvent.click(screen.getByText('Abrir'));
        await conferirAcessibilidade(document.querySelector('dialog') as HTMLElement);
    });
});
