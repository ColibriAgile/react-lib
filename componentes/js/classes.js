// Gerado de src/ por scripts/gerar-js.mjs. Não edite: mude o src e rode `pnpm build:js`.
/** Junta as classes válidas com espaço, ignorando `false`, `null`, `undefined` e texto vazio. */
export function classes(...lista) {
    return lista.filter(Boolean).join(' ');
}
