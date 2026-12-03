import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { conferirAcessibilidade } from './axe';
import { Button } from './Button';
import { ConfirmDialog, Dialog } from './Dialog';
import { Field, Input } from './Form';

function dialogo(): HTMLDialogElement {
    return document.querySelector('dialog.cm-dialog') as HTMLDialogElement;
}

describe('Dialog', () => {
    it('fechado, não mostra o conteúdo; aberto, mostra cabeçalho, corpo e rodapé do kit', () => {
        const { rerender } = render(
            <Dialog aberto={false} titulo="Etapa" aoFechar={() => undefined} rotuloFechar="Fechar">
                Corpo
            </Dialog>,
        );
        expect(dialogo().open).toBe(false);
        expect(screen.queryByText('Corpo')).toBeNull();

        rerender(
            <Dialog
                aberto
                titulo="Etapa"
                aoFechar={() => undefined}
                rotuloFechar="Fechar"
                rodape={<Button variante="principal">OK</Button>}
            >
                Corpo
            </Dialog>,
        );
        expect(dialogo().open).toBe(true);
        expect(dialogo().querySelector('.cm-dialog__head .cm-dialog__title')?.textContent).toBe('Etapa');
        expect(dialogo().querySelector('.cm-dialog__body')?.textContent).toBe('Corpo');
        expect(dialogo().querySelector('.cm-dialog__foot .cm-btn--primary')).not.toBeNull();
        const idTitulo = dialogo().getAttribute('aria-labelledby') ?? '';
        expect(document.getElementById(idTitulo)?.textContent).toBe('Etapa');
    });

    it('a largura média é o padrão, sem classe; pequena e grande usam cr-dialog--', () => {
        const { rerender } = render(
            <Dialog aberto titulo="Etapa" aoFechar={() => undefined} rotuloFechar="Fechar">
                Corpo
            </Dialog>,
        );
        expect(dialogo().className).toBe('cm-dialog');
        expect(dialogo().getAttribute('style')).toBeNull();
        rerender(
            <Dialog aberto titulo="Etapa" aoFechar={() => undefined} rotuloFechar="Fechar" largura="grande">
                Corpo
            </Dialog>,
        );
        expect(dialogo().className).toBe('cm-dialog cr-dialog--grande');
    });

    it('o × e o Esc chamam aoFechar, e o diálogo não fecha sozinho no Esc', async () => {
        const aoFechar = vi.fn();
        render(
            <Dialog aberto titulo="Etapa" aoFechar={aoFechar} rotuloFechar="Fechar">
                Corpo
            </Dialog>,
        );
        await userEvent.click(screen.getByRole('button', { name: 'Fechar', hidden: true }));
        expect(aoFechar).toHaveBeenCalledOnce();
        const cancelar = new Event('cancel', { cancelable: true });
        fireEvent(dialogo(), cancelar);
        expect(aoFechar).toHaveBeenCalledTimes(2);
        expect(cancelar.defaultPrevented).toBe(true);
    });

    it('fecha quando aberto passa a false', () => {
        function Exemplo() {
            const [aberto, setAberto] = useState(true);
            return (
                <Dialog aberto={aberto} titulo="Etapa" aoFechar={() => setAberto(false)} rotuloFechar="Fechar">
                    Corpo
                </Dialog>
            );
        }
        render(<Exemplo />);
        expect(dialogo().open).toBe(true);
        fireEvent(dialogo(), new Event('cancel', { cancelable: true }));
        expect(dialogo().open).toBe(false);
    });

    it('com campos, foca o 1º campo, e Enter envia o formulário', async () => {
        const aoEnviar = vi.fn();
        render(
            <Dialog
                aberto
                titulo="Nova categoria"
                aoFechar={() => undefined}
                rotuloFechar="Fechar"
                aoEnviar={aoEnviar}
                rodape={
                    <Button variante="principal" type="submit">
                        Salvar
                    </Button>
                }
            >
                <Field rotulo="Nome">{(controle) => <Input {...controle} />}</Field>
            </Dialog>,
        );
        const campo = screen.getByRole('textbox', { name: 'Nome', hidden: true });
        expect(document.activeElement).toBe(campo);
        await userEvent.type(campo, 'Bebidas{Enter}');
        expect(aoEnviar).toHaveBeenCalledOnce();
    });

    it('sem campos, foca o botão principal; data-foco-inicial escolhe outro', () => {
        const { unmount } = render(
            <Dialog
                aberto
                titulo="Aviso"
                aoFechar={() => undefined}
                rotuloFechar="Fechar"
                rodape={
                    <>
                        <Button variante="secundario">Não</Button>
                        <Button variante="principal">Sim</Button>
                    </>
                }
            >
                Seguir?
            </Dialog>,
        );
        expect(document.activeElement?.textContent).toBe('Sim');
        unmount();

        render(
            <Dialog
                aberto
                titulo="Aviso"
                aoFechar={() => undefined}
                rotuloFechar="Fechar"
                rodape={
                    <>
                        <Button variante="secundario" data-foco-inicial>
                            Não
                        </Button>
                        <Button variante="principal">Sim</Button>
                    </>
                }
            >
                Seguir?
            </Dialog>,
        );
        expect(document.activeElement?.textContent).toBe('Não');
    });
});

describe('ConfirmDialog', () => {
    it('Cancelar e Confirmar chamam os callbacks, com o principal à direita e com o foco', async () => {
        const aoConfirmar = vi.fn();
        const aoCancelar = vi.fn();
        render(
            <ConfirmDialog
                aberto
                titulo="Excluir categoria"
                rotuloConfirmar="Excluir"
                rotuloCancelar="Cancelar"
                rotuloFechar="Fechar"
                aoConfirmar={aoConfirmar}
                aoCancelar={aoCancelar}
            >
                Excluir a categoria <strong>Bebidas</strong>?
            </ConfirmDialog>,
        );
        const botoes = Array.from(dialogo().querySelectorAll('.cm-dialog__foot button')).map((b) => b.textContent);
        expect(botoes).toEqual(['Cancelar', 'Excluir']);
        expect(dialogo().className).toBe('cm-dialog cr-dialog--pequena');
        expect(document.activeElement?.textContent).toBe('Excluir');
        await userEvent.click(screen.getByRole('button', { name: 'Excluir', hidden: true }));
        expect(aoConfirmar).toHaveBeenCalledOnce();
        await userEvent.click(screen.getByRole('button', { name: 'Cancelar', hidden: true }));
        expect(aoCancelar).toHaveBeenCalledOnce();
    });

    it('enviando desabilita os botões; o erro da API aparece abaixo da pergunta', () => {
        render(
            <ConfirmDialog
                aberto
                titulo="Reenviar convite"
                rotuloConfirmar="Reenviar"
                rotuloCancelar="Cancelar"
                rotuloFechar="Fechar"
                aoConfirmar={() => undefined}
                aoCancelar={() => undefined}
                enviando
                erro="O convite já foi aceito."
            >
                Reenviar o convite para <strong>Tiago Ramos</strong>?
            </ConfirmDialog>,
        );
        const botoes = Array.from(dialogo().querySelectorAll<HTMLButtonElement>('.cm-dialog__foot button'));
        expect(botoes.map((botao) => botao.disabled)).toEqual([true, true]);
        const erro = screen.getByRole('alert', { hidden: true });
        expect(erro.textContent).toBe('O convite já foi aceito.');
        expect(dialogo().querySelector('.cm-dialog__body')?.lastElementChild).toBe(erro);
    });

    it('não tem violação critical nem serious do axe', async () => {
        render(
            <ConfirmDialog
                aberto
                titulo="Excluir categoria"
                rotuloConfirmar="Excluir"
                rotuloCancelar="Cancelar"
                rotuloFechar="Fechar"
                aoConfirmar={() => undefined}
                aoCancelar={() => undefined}
            >
                Excluir a categoria <strong>Bebidas</strong>?
            </ConfirmDialog>,
        );
        await conferirAcessibilidade(dialogo());
    });
});
