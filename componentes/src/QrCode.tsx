import qrcode from 'qrcode-generator';

/** Nível de correção de erro do código: quanto do código pode faltar ou estar sujo e ainda ser lido. */
export type CorrecaoQr = 'L' | 'M' | 'Q' | 'H';

/**
 * O texto em UTF-8, um caractere por byte, como a biblioteca espera no modo Byte. Sem `TextEncoder` (o jsdom do Jest do
 * Create React App não tem), os mesmos bytes saem do `encodeURIComponent`.
 */
function emBytes(texto: string): string {
    if (typeof TextEncoder === 'function') {
        return Array.from(new TextEncoder().encode(texto), (byte) => String.fromCharCode(byte)).join('');
    }
    return encodeURIComponent(texto).replace(/%([0-9A-F]{2})/g, (_, hexa: string) =>
        String.fromCharCode(parseInt(hexa, 16)),
    );
}

/** O caminho SVG dos módulos escuros, um quadrado de 1 unidade cada, deslocados pela margem. */
function caminho(valor: string, correcao: CorrecaoQr, margem: number): { d: string; lado: number } {
    const codigo = qrcode(0, correcao);
    codigo.addData(emBytes(valor), 'Byte');
    codigo.make();
    const modulos = codigo.getModuleCount();
    let d = '';
    for (let linha = 0; linha < modulos; linha++) {
        for (let coluna = 0; coluna < modulos; coluna++) {
            if (codigo.isDark(linha, coluna)) d += `M${coluna + margem} ${linha + margem}h1v1h-1z`;
        }
    }
    return { d, lado: modulos + margem * 2 };
}

export interface QrCodeProps {
    /** O que o código abre (ex.: o `otpauthUri` do app autenticador). */
    valor: string;
    /** O que o código é, para o leitor de tela (ex.: "QR code para o app autenticador"). */
    rotulo: string;
    /** Lado da imagem, em px. */
    tamanho?: number;
    /** `M` (15%) por padrão. */
    correcao?: CorrecaoQr;
    /** Zona de silêncio, em módulos; o kit pede no mínimo 2. */
    margem?: number;
}

/**
 * Código QR no `.cm-qr` do kit: SVG em preto e branco literais (o leitor falha com o código invertido no tema escuro),
 * gerado na hora, sem imagem de fora. O texto do que o código abre vai ao lado, em `.cm-qr__text`.
 */
export function QrCode({ valor, rotulo, tamanho = 176, correcao = 'M', margem = 2 }: QrCodeProps) {
    const { d, lado } = caminho(valor, correcao, margem);
    return (
        <div className="cm-qr">
            <svg
                role="img"
                aria-label={rotulo}
                width={tamanho}
                height={tamanho}
                viewBox={`0 0 ${lado} ${lado}`}
                shapeRendering="crispEdges"
            >
                <rect width={lado} height={lado} fill="#fff" />
                <path d={d} fill="#000" />
            </svg>
        </div>
    );
}
