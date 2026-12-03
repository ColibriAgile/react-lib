import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { conferirAcessibilidade } from './axe';
import { ReasonDialog, type ReasonDialogProps } from './ReasonDialog';

const textos = { rotuloConfirmar: 'Suspender', rotuloCancelar: 'Cancelar', rotuloFechar: 'Fechar' };

/** O diálogo com o botão que abre, como o app usa; `aoConfirmar` fecha o diálogo. */
function Tela(props: Partial<ReasonDialogProps>) {
    const [aberto, setAberto] = useState(false);
    return (
        <>
            <button type="button" onClick={() => setAberto(true)}>
                Abrir
            </button>
            <ReasonDialog
                aberto={aberto}
                titulo="Suspender loja"
                rotuloMotivo="Motivo da suspensão"
                dica="A loja vê este texto no portal."
                {...textos}
                aoCancelar={() => setAberto(false)}
                {...props}
                aoConfirmar={(motivo) => {
                    props.aoConfirmar?.(motivo);
                    setAberto(false);
                }}
            >
                Suspender a loja <strong>Bella Massa</strong>? O catálogo sai do ar.
            </ReasonDialog>
        </>
    );
}

function campo() {
    return screen.getByLabelText<HTMLTextAreaElement>('Motivo da suspensão');
}

describe('ReasonDialog', () => {
    it('mostra a pergunta, o campo com a dica e o contador, e o foco vai ao campo', async () => {
        render(<Tela />);
        await userEvent.click(screen.getByRole('button', { name: 'Abrir' }));
        expect(document.querySelector('.cm-dialog__body > .cr-campos > p')?.textContent).toBe(
            'Suspender a loja Bella Massa? O catálogo sai do ar.',
        );
        expect(document.activeElement).toBe(campo());
        expect(campo().getAttribute('maxlength')).toBe('500');
        const dica = document.getElementById(campo().getAttribute('aria-describedby') ?? '');
        expect(dica?.textContent).toBe('A loja vê este texto no portal. 0/500');
        await userEvent.type(campo(), 'Contrato');
        expect(document.querySelector('.cr-contador')?.textContent).toBe('8/500');
    });

    it('motivo curto não chega ao app: o erro aparece no campo, que recebe o foco', async () => {
        const aoConfirmar = vi.fn();
        render(<Tela aoConfirmar={aoConfirmar} />);
        await userEvent.click(screen.getByRole('button', { name: 'Abrir' }));
        await userEvent.type(campo(), '  curto   ');
        await userEvent.click(screen.getByRole('button', { name: 'Suspender' }));
        expect(aoConfirmar).not.toHaveBeenCalled();
        expect(campo().getAttribute('aria-invalid')).toBe('true');
        expect(document.querySelector('.cm-field__error')?.textContent).toBe(
            'Escreva o motivo com pelo menos 10 caracteres.',
        );
        expect(document.activeElement).toBe(campo());
    });

    it('confirma com o motivo sem os espaços das pontas, e ao abrir de novo o campo vem vazio', async () => {
        const aoConfirmar = vi.fn();
        render(<Tela aoConfirmar={aoConfirmar} />);
        await userEvent.click(screen.getByRole('button', { name: 'Abrir' }));
        await userEvent.type(campo(), '  Contrato encerrado.  ');
        await userEvent.click(screen.getByRole('button', { name: 'Suspender' }));
        expect(aoConfirmar).toHaveBeenCalledWith('Contrato encerrado.');

        await userEvent.click(screen.getByRole('button', { name: 'Abrir' }));
        expect(campo().value).toBe('');
        expect(campo().getAttribute('aria-invalid')).toBeNull();
    });

    it('Enter no campo quebra a linha e não envia', async () => {
        const aoConfirmar = vi.fn();
        render(<Tela aoConfirmar={aoConfirmar} />);
        await userEvent.click(screen.getByRole('button', { name: 'Abrir' }));
        await userEvent.type(campo(), 'Contrato encerrado.{Enter}Fim.');
        expect(aoConfirmar).not.toHaveBeenCalled();
        expect(campo().value).toBe('Contrato encerrado.\nFim.');
    });

    it('enviando, os botões e o campo ficam desabilitados; o erro da API aparece acima do campo', async () => {
        render(<Tela enviando erro="A loja já está suspensa." />);
        await userEvent.click(screen.getByRole('button', { name: 'Abrir' }));
        expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Suspender' }).disabled).toBe(true);
        expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Cancelar' }).disabled).toBe(true);
        expect(campo().disabled).toBe(true);
        expect(screen.getByRole('alert').textContent).toBe('A loja já está suspensa.');
    });

    it('aceita outro mínimo e os textos de outro idioma', async () => {
        const aoConfirmar = vi.fn();
        render(
            <Tela
                aoConfirmar={aoConfirmar}
                minimo={3}
                maximo={60}
                textos={{ curto: (n) => `At least ${n} characters.`, contador: (a, m) => `${a} of ${m}` }}
            />,
        );
        await userEvent.click(screen.getByRole('button', { name: 'Abrir' }));
        await userEvent.type(campo(), 'ab');
        await userEvent.click(screen.getByRole('button', { name: 'Suspender' }));
        expect(document.querySelector('.cm-field__error')?.textContent).toBe('At least 3 characters.');
        expect(document.querySelector('.cr-contador')?.textContent).toBe('2 of 60');
        await userEvent.type(campo(), 'c');
        await userEvent.click(screen.getByRole('button', { name: 'Suspender' }));
        expect(aoConfirmar).toHaveBeenCalledWith('abc');
    });

    it('não tem violação critical nem serious do axe', async () => {
        const { container } = render(<Tela />);
        await userEvent.click(screen.getByRole('button', { name: 'Abrir' }));
        await userEvent.click(screen.getByRole('button', { name: 'Suspender' }));
        await conferirAcessibilidade(container);
    });
});
