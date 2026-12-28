// A grade de referência do motor de esquema (src/esquema/colibri-esquema.ts): a saída do próprio motor em 540 casos.
//
// Quem a lê: o teste daqui (src/esquema/colibri-esquema.teste.ts) e a suíte do Colibri Menu, que compara a implementação
// em C# do servidor token a token com ela. O sha256 do motor vai junto: mudar o motor sem rodar este script deixa os
// dois vermelhos.
//
// Uso, em componentes/:  node scripts/gerar-referencia-do-esquema.mjs
// O Node lê o TypeScript direto (22.18 ou mais novo): sem dependência e sem passo de build.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as motor from '../src/esquema/colibri-esquema.ts';

const caminhoDoMotor = new URL('../src/esquema/colibri-esquema.ts', import.meta.url);
const saida = new URL('../src/esquema/esquema-referencia.json', import.meta.url);
const sha256 = createHash('sha256').update(readFileSync(caminhoDoMotor)).digest('hex');

// A grade: os dois temas Colibri, extremos, cores fortes e apagadas, e ações que o motor tem de ajustar (amarelo no
// claro, azul-marinho no escuro). Marca nula é a loja que não escolheu a dela (completarSementes); o verde tem
// luminosidade média: nem o texto claro nem o escuro têm 4,5:1 sobre ele, e a faixa precisa de ajuste.
const ambientes = [
    '#f2f5f9',
    '#0b1822',
    '#ffffff',
    '#0d1626',
    '#000000',
    '#808080',
    '#fff8e7',
    '#2b0a3d',
    '#ff0000',
    '#777',
];
const acoes = ['#1b6ec2', '#166534', '#35c06a', '#ffd400', '#0a1a3a', '#fff'];
const marcas = [null, '#b45309', '#2e8b57'];
const modos = [undefined, 'light', 'dark'];

const casos = [];
for (const ambiente of ambientes)
    for (const acao of acoes)
        for (const marca of marcas)
            for (const modo of modos) {
                const sementes = motor.completarSementes({ ambiente, acao, marca });
                const e = motor.derivarEsquema(sementes, modo);
                casos.push({
                    s: [sementes.ambiente, sementes.acao, sementes.marca],
                    f: modo ?? null,
                    m: e.modo,
                    // Os tokens na ordem do motor, só os valores: o teste confere os nomes uma vez.
                    t: Object.values(e.tokens).join(' '),
                    a: e.ajustes.map((a) => `${a.token}=${a.obtido}`).join(' '),
                });
            }

// A marca automática: as ações da tabela da regra (as três últimas caem na cor de reserva) e uma grade do sRGB.
const niveis = ['00', '55', 'aa', 'ff'];
const automaticas = ['#1b6ec2', '#c62828', '#166534', '#e65100', '#5d4037', '#0d2a4a', '#607080']
    .concat(niveis.flatMap((r) => niveis.flatMap((g) => niveis.map((b) => `#${r}${g}${b}`))))
    .map((acao) => ({ acao, marca: motor.marcaAutomatica(acao) }));

const doc = {
    gerador: 'react-lib: componentes/scripts/gerar-referencia-do-esquema.mjs',
    versao: motor.ESQUEMA_VERSAO,
    sha256,
    tokens: Object.keys(motor.derivarEsquema().tokens),
    marcas: automaticas,
    casos,
};
writeFileSync(saida, `${JSON.stringify(doc)}\n`);
console.log(`${casos.length} casos, ${automaticas.length} marcas, sha256 ${sha256} → ${fileURLToPath(saida)}`);
