import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { conferirAcessibilidade } from './axe';
import { ImageUpload, limitesEmTexto, validarImagem, type DimensoesImagem } from './ImageUpload';
import { Tag } from './Tag';
import { OneTimeSecret } from './OneTimeSecret';

function arquivo(nome: string, tipo: string, bytes = 1000) {
    return new File([new Uint8Array(bytes)], nome, { type: tipo });
}

function dimensoes(largura: number, altura: number) {
    return (): Promise<DimensoesImagem> => Promise.resolve({ largura, altura });
}

describe('validarImagem', () => {
    it('aceita JPG, PNG e WebP dentro dos limites padrão', async () => {
        for (const tipo of ['image/jpeg', 'image/png', 'image/webp']) {
            expect(await validarImagem(arquivo('a', tipo), { lerDimensoes: dimensoes(800, 600) })).toBeUndefined();
        }
    });

    it('recusa outro formato', async () => {
        expect(await validarImagem(arquivo('a.gif', 'image/gif'), { lerDimensoes: dimensoes(800, 600) })).toBe(
            'Use uma imagem JPG, PNG ou WebP.',
        );
    });

    it('recusa acima de 5 MB, dizendo o tamanho', async () => {
        const grande = arquivo('a.jpg', 'image/jpeg', 6.2 * 1024 * 1024);
        expect(await validarImagem(grande, { lerDimensoes: dimensoes(800, 600) })).toBe(
            'A imagem tem 6,2 MB; o máximo é 5 MB.',
        );
    });

    it('recusa abaixo de 800 × 600 px, dizendo o tamanho da imagem', async () => {
        expect(await validarImagem(arquivo('a.jpg', 'image/jpeg'), { lerDimensoes: dimensoes(640, 480) })).toBe(
            'A imagem tem 640 × 480 px; o mínimo é 800 × 600 px.',
        );
    });

    it('arquivo que não abre', async () => {
        const quebrada = () => Promise.reject(new Error('quebrada'));
        expect(await validarImagem(arquivo('a.jpg', 'image/jpeg'), { lerDimensoes: quebrada })).toBe(
            'Não deu para abrir a imagem. Confira o arquivo e tente de novo.',
        );
    });
});

describe('ImageUpload', () => {
    it('confere e entrega o arquivo escolhido', async () => {
        const aoEscolher = vi.fn();
        render(<ImageUpload rotulo="Foto do produto" aoEscolher={aoEscolher} lerDimensoes={dimensoes(1600, 1200)} />);
        const campo = screen.getByLabelText<HTMLInputElement>(/Escolha ou solte uma imagem aqui/);
        expect(campo.accept).toBe('image/jpeg,image/png,image/webp');
        const foto = arquivo('pizza.jpg', 'image/jpeg');
        await userEvent.upload(campo, foto);
        await waitFor(() => expect(aoEscolher).toHaveBeenCalledWith(foto));
        expect(screen.queryByRole('alert')).toBeNull();
    });

    it('mostra o problema sem chamar o app, e o campo fica inválido', async () => {
        const aoEscolher = vi.fn();
        render(<ImageUpload rotulo="Foto do produto" aoEscolher={aoEscolher} lerDimensoes={dimensoes(640, 480)} />);
        const campo = screen.getByLabelText<HTMLInputElement>(/Escolha ou solte/);
        await userEvent.upload(campo, arquivo('pequena.jpg', 'image/jpeg'));
        expect((await screen.findByRole('alert')).textContent).toBe(
            'A imagem tem 640 × 480 px; o mínimo é 800 × 600 px.',
        );
        expect(aoEscolher).not.toHaveBeenCalled();
        expect(campo.getAttribute('aria-invalid')).toBe('true');
        expect(screen.getByRole('group', { name: 'Foto do produto' }).className).toBe('cm-field cr-imagem is-invalid');
    });

    it('aceita o arquivo solto na área, que mostra quando está por cima', async () => {
        const aoEscolher = vi.fn();
        const { container } = render(
            <ImageUpload rotulo="Foto" aoEscolher={aoEscolher} lerDimensoes={dimensoes(800, 600)} />,
        );
        const area = container.querySelector('.cm-import') as HTMLElement;
        fireEvent.dragOver(area);
        expect(area.className).toBe('cm-import cr-import is-over');
        const foto = arquivo('a.png', 'image/png');
        fireEvent.drop(area, { dataTransfer: { files: [foto] } });
        await waitFor(() => expect(aoEscolher).toHaveBeenCalledWith(foto));
        expect(area.className).toBe('cm-import cr-import');
    });

    it('a imagem atual: a situação e o detalhe que o app passa, e o remover', async () => {
        const aoRemover = vi.fn();
        render(
            <ImageUpload
                rotulo="Foto"
                aoEscolher={() => undefined}
                aoRemover={aoRemover}
                imagem={{
                    url: 'https://cdn.exemplo/m.jpg',
                    situacao: <Tag tom="perigo">Recusada</Tag>,
                    detalhe: 'Imagem desfocada.',
                }}
            />,
        );
        expect(screen.getByRole<HTMLImageElement>('img', { name: 'Imagem atual' }).src).toBe(
            'https://cdn.exemplo/m.jpg',
        );
        expect(screen.getByText('Recusada').className).toBe('cm-tag cm-tag--danger');
        expect(screen.getByText('Imagem desfocada.')).toBeTruthy();
        expect(screen.getByText('Escolha ou solte outra imagem para trocar')).toBeTruthy();
        await userEvent.click(screen.getByRole('button', { name: 'Remover' }));
        expect(aoRemover).toHaveBeenCalled();
    });

    it('enviando: área ocupada, campo desabilitado e o andamento anunciado', () => {
        render(
            <ImageUpload
                rotulo="Foto"
                aoEscolher={() => undefined}
                enviando
                imagem={{ url: null, situacao: <Tag>Processando</Tag> }}
            />,
        );
        expect(screen.getByLabelText<HTMLInputElement>(/Enviando a imagem/).disabled).toBe(true);
        expect(screen.getByRole('status').textContent).toBe('Enviando a imagem…');
        expect(screen.getByText('Processando').className).toBe('cm-tag');
    });

    it('não tem violação critical nem serious do axe', async () => {
        const { container } = render(
            <ImageUpload
                rotulo="Foto"
                aoEscolher={() => undefined}
                erro="A imagem passou de 5 MB."
                imagem={{ url: 'https://cdn.exemplo/m.jpg', situacao: <Tag tom="sucesso">Aprovada</Tag> }}
                aoRemover={() => undefined}
            />,
        );
        await conferirAcessibilidade(container);
    });
});

describe('limites da imagem', () => {
    it('os textos saem dos limites que o app passa', async () => {
        const limites = {
            tipos: ['image/png', 'image/gif'],
            bytesMaximos: 2 * 1024 * 1024,
            larguraMinima: 400,
            alturaMinima: 400,
        };
        expect(limitesEmTexto(limites)).toEqual({ formatos: 'PNG ou GIF', megabytes: '2', minimo: '400 × 400 px' });
        expect(
            await validarImagem(arquivo('a.jpg', 'image/jpeg'), { limites, lerDimensoes: dimensoes(400, 400) }),
        ).toBe('Use uma imagem PNG ou GIF.');
        expect(await validarImagem(arquivo('a.png', 'image/png'), { limites, lerDimensoes: dimensoes(300, 500) })).toBe(
            'A imagem tem 300 × 500 px; o mínimo é 400 × 400 px.',
        );
        render(<ImageUpload rotulo="Logo" aoEscolher={() => undefined} limites={limites} />);
        expect(screen.getByText('PNG ou GIF, a partir de 400 × 400 px e até 2 MB.')).toBeTruthy();
    });
});

describe('OneTimeSecret', () => {
    const valores = [
        { rotulo: 'Client ID', valor: 'cli_8Hq2' },
        { rotulo: 'Client secret', valor: 'sk_live_9fA2Lm' },
    ];

    it('avisa que não aparece de novo e mostra cada valor com o copiar', () => {
        render(<OneTimeSecret valores={valores} />);
        expect(screen.getByText(/o segredo não aparece de novo/)).toBeTruthy();
        const segredo = screen.getByRole('group', { name: 'Client secret' });
        expect(segredo.querySelector('code')?.textContent).toBe('sk_live_9fA2Lm');
        expect(screen.getAllByRole('button', { name: 'Copiar' })).toHaveLength(2);
    });

    it('não tem violação critical nem serious do axe', async () => {
        const { container } = render(<OneTimeSecret valores={valores} />);
        await conferirAcessibilidade(container);
    });
});
