// Gera a pasta `js/`: a lib em JavaScript puro, para os apps que não compilam TypeScript (os do Create React App, que
// recebem a react-lib como submódulo no src). O código continua em `src/`; a pasta `js/` não é editada à mão.
//
// O tsc mantém os imports como estão (`./Form`). Este script põe o `.js` no fim de cada import relativo, porque o
// webpack 5 exige a extensão nos arquivos de um pacote com `"type": "module"`.
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = fileURLToPath(new URL('..', import.meta.url));
const saida = join(raiz, 'js');

rmSync(saida, { recursive: true, force: true });

const tsc = spawnSync(process.execPath, [join(raiz, 'node_modules/typescript/bin/tsc'), '-p', 'tsconfig.js.json'], {
    cwd: raiz,
    stdio: 'inherit',
});
if (tsc.status !== 0) process.exit(tsc.status ?? 1);

const importRelativo = /(\bfrom\s*|\bimport\s*\(?\s*)(['"])(\.\.?\/[^'"]+?)\2/g;

for (const nome of readdirSync(saida, { recursive: true })) {
    if (!String(nome).endsWith('.js')) continue;
    const caminho = join(saida, String(nome));
    const original = readFileSync(caminho, 'utf8');
    const ajustado = original.replace(importRelativo, (trecho, antes, aspas, alvo) =>
        /\.(js|mjs|cjs|json|css)$/.test(alvo) ? trecho : `${antes}${aspas}${alvo}.js${aspas}`,
    );
    const cabecalho = '// Gerado de src/ por scripts/gerar-js.mjs. Não edite: mude o src e rode `pnpm build:js`.\n';
    writeFileSync(caminho, cabecalho + ajustado);
}
