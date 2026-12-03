'use client';

import { useId, useState, type ChangeEvent, type DragEvent, type ReactNode } from 'react';

import { Button } from './Button';
import { classes } from './classes';

/** O que a API do produto aceita. O padrão: JPG, PNG e WebP, a partir de 800 × 600 px e até 5 MB. */
export interface LimitesImagem {
    /** Tipos MIME aceitos (`image/jpeg`, `image/png`, `image/webp`…). */
    tipos: readonly string[];
    /** Em bytes; 5 MB são 5 × 1024 × 1024. */
    bytesMaximos: number;
    larguraMinima: number;
    alturaMinima: number;
}

export const LIMITES_IMAGEM_PADRAO: LimitesImagem = {
    tipos: ['image/jpeg', 'image/png', 'image/webp'],
    bytesMaximos: 5 * 1024 * 1024,
    larguraMinima: 800,
    alturaMinima: 600,
};

export interface DimensoesImagem {
    largura: number;
    altura: number;
}

/** Os limites em texto, para as mensagens: formatos ("JPG, PNG ou WebP"), máximo em MB e mínimo em px. */
export interface LimitesEmTexto {
    formatos: string;
    megabytes: string;
    minimo: string;
}

export interface TextosImagem {
    escolher: string;
    trocar: string;
    enviando: string;
    verificando: string;
    /** Os limites, embaixo do texto principal. */
    limites: (limites: LimitesEmTexto) => string;
    botao: string;
    previa: string;
    remover: string;
    tipo: (limites: LimitesEmTexto) => string;
    tamanho: (megabytes: string, limites: LimitesEmTexto) => string;
    dimensoes: (largura: number, altura: number, limites: LimitesEmTexto) => string;
    ilegivel: string;
}

export const TEXTOS_IMAGEM_PADRAO: TextosImagem = {
    escolher: 'Escolha ou solte uma imagem aqui',
    trocar: 'Escolha ou solte outra imagem para trocar',
    enviando: 'Enviando a imagem…',
    verificando: 'Conferindo a imagem…',
    limites: (l) => `${l.formatos}, a partir de ${l.minimo} e até ${l.megabytes} MB.`,
    botao: 'Escolher',
    previa: 'Imagem atual',
    remover: 'Remover',
    tipo: (l) => `Use uma imagem ${l.formatos}.`,
    tamanho: (megabytes, l) => `A imagem tem ${megabytes} MB; o máximo é ${l.megabytes} MB.`,
    dimensoes: (largura, altura, l) => `A imagem tem ${largura} × ${altura} px; o mínimo é ${l.minimo}.`,
    ilegivel: 'Não deu para abrir a imagem. Confira o arquivo e tente de novo.',
};

const NOMES_DOS_TIPOS: Record<string, string> = {
    'image/jpeg': 'JPG',
    'image/png': 'PNG',
    'image/webp': 'WebP',
    'image/gif': 'GIF',
    'image/avif': 'AVIF',
    'image/svg+xml': 'SVG',
};

/** Os limites em texto: "JPG, PNG ou WebP", "5" (MB) e "800 × 600 px". */
export function limitesEmTexto(limites: LimitesImagem, idioma = 'pt-BR'): LimitesEmTexto {
    const nomes = limites.tipos.map((tipo) => NOMES_DOS_TIPOS[tipo] ?? tipo.replace(/^image\//, '').toUpperCase());
    const formatos = new Intl.ListFormat(idioma, { type: 'disjunction' }).format(nomes);
    const megabytes = new Intl.NumberFormat(idioma, { maximumFractionDigits: 1 }).format(
        limites.bytesMaximos / 1024 / 1024,
    );
    return { formatos, megabytes, minimo: `${limites.larguraMinima} × ${limites.alturaMinima} px` };
}

/** Largura e altura da imagem, lidas no navegador antes de enviar. */
export async function lerDimensoesDaImagem(arquivo: Blob): Promise<DimensoesImagem> {
    if (typeof createImageBitmap === 'function') {
        const bitmap = await createImageBitmap(arquivo);
        const dimensoes = { largura: bitmap.width, altura: bitmap.height };
        bitmap.close();
        return dimensoes;
    }
    const endereco = URL.createObjectURL(arquivo);
    try {
        return await new Promise((resolver, rejeitar) => {
            const imagem = new Image();
            imagem.onload = () => resolver({ largura: imagem.naturalWidth, altura: imagem.naturalHeight });
            imagem.onerror = () => rejeitar(new Error('Imagem ilegível'));
            imagem.src = endereco;
        });
    } finally {
        URL.revokeObjectURL(endereco);
    }
}

export interface OpcoesValidacaoImagem {
    limites?: LimitesImagem;
    textos?: Partial<TextosImagem>;
    /** Troca a leitura das dimensões (nos testes, ou para ler de outro jeito). */
    lerDimensoes?: (arquivo: Blob) => Promise<DimensoesImagem>;
    idioma?: string;
}

/**
 * Confere o arquivo antes do envio, com as regras da API: o formato, o tamanho e as dimensões mínimas. Devolve a
 * mensagem do primeiro problema, ou `undefined`. A API confere de novo e pode recusar depois, no processamento.
 */
export async function validarImagem(
    arquivo: File,
    {
        limites = LIMITES_IMAGEM_PADRAO,
        textos,
        lerDimensoes = lerDimensoesDaImagem,
        idioma = 'pt-BR',
    }: OpcoesValidacaoImagem = {},
): Promise<string | undefined> {
    const t = { ...TEXTOS_IMAGEM_PADRAO, ...textos };
    const emTexto = limitesEmTexto(limites, idioma);
    if (!limites.tipos.includes(arquivo.type)) return t.tipo(emTexto);
    if (arquivo.size > limites.bytesMaximos) {
        const megabytes = new Intl.NumberFormat(idioma, { maximumFractionDigits: 1 }).format(
            arquivo.size / 1024 / 1024,
        );
        return t.tamanho(megabytes, emTexto);
    }
    let dimensoes: DimensoesImagem;
    try {
        dimensoes = await lerDimensoes(arquivo);
    } catch {
        return t.ilegivel;
    }
    if (dimensoes.largura < limites.larguraMinima || dimensoes.altura < limites.alturaMinima) {
        return t.dimensoes(dimensoes.largura, dimensoes.altura, emTexto);
    }
    return undefined;
}

/** A imagem atual. A situação e o detalhe vêm do produto (ex.: no Delivery, o `ImageStatusTag` e o motivo da recusa). */
export interface ImagemAtual {
    /** Endereço para a prévia; `null` enquanto o servidor processa. */
    url: string | null;
    /** A situação da imagem, normalmente uma etiqueta (`Tag`). */
    situacao?: ReactNode;
    /** Linha de apoio abaixo da situação (ex.: o motivo da recusa, ou "leva alguns segundos" enquanto processa). */
    detalhe?: ReactNode;
}

export interface ImageUploadProps extends OpcoesValidacaoImagem {
    /** Rótulo do campo (ex.: "Foto do produto"). */
    rotulo: string;
    imagem?: ImagemAtual | null;
    /** Recebe o arquivo já conferido; o app envia à API e depois passa a `imagem` e o `enviando`. */
    aoEscolher: (arquivo: File) => void;
    /** Mostra o "Remover" ao lado da imagem atual. */
    aoRemover?: () => void;
    enviando?: boolean;
    /** Erro da API (ex.: 413 ou 415). O erro da conferência local aparece no mesmo lugar. */
    erro?: string;
    desabilitado?: boolean;
}

/**
 * Campo de imagem: a imagem atual com a situação e o detalhe que o app passar, e a área de soltar do kit
 * (`.cm-import`), que também abre o seletor de arquivo. O arquivo é conferido antes de chegar ao app, com os `limites`
 * da API, para a pessoa não esperar o envio para saber que a foto é pequena demais.
 */
export function ImageUpload({
    rotulo,
    imagem,
    aoEscolher,
    aoRemover,
    enviando = false,
    erro,
    desabilitado = false,
    limites = LIMITES_IMAGEM_PADRAO,
    textos,
    lerDimensoes,
    idioma,
}: ImageUploadProps) {
    const t = { ...TEXTOS_IMAGEM_PADRAO, ...textos };
    const id = useId();
    const [sobre, setSobre] = useState(false);
    const [verificando, setVerificando] = useState(false);
    const [erroLocal, setErroLocal] = useState<string>();
    const ocupado = enviando || verificando || desabilitado;
    const mensagem = erroLocal ?? erro;

    async function receber(arquivo: File | undefined) {
        if (!arquivo || ocupado) return;
        setErroLocal(undefined);
        setVerificando(true);
        const problema = await validarImagem(arquivo, { limites, textos, lerDimensoes, idioma });
        setVerificando(false);
        if (problema) setErroLocal(problema);
        else aoEscolher(arquivo);
    }

    function aoSelecionar(evento: ChangeEvent<HTMLInputElement>) {
        const arquivo = evento.target.files?.[0];
        evento.target.value = '';
        void receber(arquivo);
    }

    function aoPassar(evento: DragEvent<HTMLLabelElement>) {
        evento.preventDefault();
        if (!ocupado) setSobre(true);
    }

    function aoSoltar(evento: DragEvent<HTMLLabelElement>) {
        evento.preventDefault();
        setSobre(false);
        void receber(evento.dataTransfer?.files?.[0]);
    }

    let principal = imagem ? t.trocar : t.escolher;
    if (verificando) principal = t.verificando;
    if (enviando) principal = t.enviando;

    return (
        <div
            className={classes('cm-field', 'cr-imagem', mensagem && 'is-invalid')}
            role="group"
            aria-labelledby={`${id}-rotulo`}
        >
            <span className="cm-field__label" id={`${id}-rotulo`}>
                {rotulo}
            </span>
            {imagem && (
                <div className="cr-imagem__atual">
                    {imagem.url ? (
                        <img className="cr-imagem__previa" src={imagem.url} alt={t.previa} width={96} height={96} />
                    ) : (
                        <span className="cr-imagem__previa cr-imagem__previa--vazia">
                            <i className="bi bi-image" aria-hidden="true" />
                        </span>
                    )}
                    {(imagem.situacao || imagem.detalhe) && (
                        <div className="cr-imagem__situacao">
                            {imagem.situacao}
                            {imagem.detalhe && <span className="cr-imagem__detalhe">{imagem.detalhe}</span>}
                        </div>
                    )}
                    {aoRemover && (
                        <Button variante="perigoTexto" tamanho="pequeno" disabled={ocupado} onClick={aoRemover}>
                            {t.remover}
                        </Button>
                    )}
                </div>
            )}
            <label
                className={classes('cm-import', 'cr-import', sobre && 'is-over', ocupado && 'is-busy')}
                onDragOver={aoPassar}
                onDragLeave={() => setSobre(false)}
                onDrop={aoSoltar}
            >
                <i className={classes('bi', ocupado ? 'bi-hourglass-split' : 'bi-image')} aria-hidden="true" />
                <span className="cm-import__text">
                    <strong>{principal}</strong>
                    <span>{t.limites(limitesEmTexto(limites, idioma))}</span>
                </span>
                <span className="cm-btn cm-btn--sm" aria-hidden="true">
                    {t.botao}
                </span>
                <input
                    type="file"
                    className="cr-oculto"
                    accept={limites.tipos.join(',')}
                    disabled={ocupado}
                    aria-describedby={mensagem ? `${id}-erro` : undefined}
                    aria-invalid={mensagem ? true : undefined}
                    onChange={aoSelecionar}
                />
            </label>
            <span className="cr-oculto" role="status">
                {verificando || enviando ? principal : ''}
            </span>
            {mensagem && (
                <div className="cm-field__error" id={`${id}-erro`} role="alert">
                    <span>{mensagem}</span>
                </div>
            )}
        </div>
    );
}
