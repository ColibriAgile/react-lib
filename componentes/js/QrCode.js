// Gerado de src/ por scripts/gerar-js.mjs. Não edite: mude o src e rode `pnpm build:js`.
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import qrcode from 'qrcode-generator';
/**
 * O texto em UTF-8, um caractere por byte, como a biblioteca espera no modo Byte. Sem `TextEncoder` (o jsdom do Jest do
 * Create React App não tem), os mesmos bytes saem do `encodeURIComponent`.
 */
function emBytes(texto) {
    if (typeof TextEncoder === 'function') {
        return Array.from(new TextEncoder().encode(texto), (byte) => String.fromCharCode(byte)).join('');
    }
    return encodeURIComponent(texto).replace(/%([0-9A-F]{2})/g, (_, hexa) => String.fromCharCode(parseInt(hexa, 16)));
}
/** O caminho SVG dos módulos escuros, um quadrado de 1 unidade cada, deslocados pela margem. */
function caminho(valor, correcao, margem) {
    const codigo = qrcode(0, correcao);
    codigo.addData(emBytes(valor), 'Byte');
    codigo.make();
    const modulos = codigo.getModuleCount();
    let d = '';
    for (let linha = 0; linha < modulos; linha++) {
        for (let coluna = 0; coluna < modulos; coluna++) {
            if (codigo.isDark(linha, coluna))
                d += `M${coluna + margem} ${linha + margem}h1v1h-1z`;
        }
    }
    return { d, lado: modulos + margem * 2 };
}
/**
 * Código QR no `.cm-qr` do kit: SVG em preto e branco literais (o leitor falha com o código invertido no tema escuro),
 * gerado na hora, sem imagem de fora. O texto do que o código abre vai ao lado, em `.cm-qr__text`.
 */
export function QrCode({ valor, rotulo, tamanho = 176, correcao = 'M', margem = 2 }) {
    const { d, lado } = caminho(valor, correcao, margem);
    return (_jsx("div", { className: "cm-qr", children: _jsxs("svg", { role: "img", "aria-label": rotulo, width: tamanho, height: tamanho, viewBox: `0 0 ${lado} ${lado}`, shapeRendering: "crispEdges", children: [_jsx("rect", { width: lado, height: lado, fill: "#fff" }), _jsx("path", { d: d, fill: "#000" })] }) }));
}
