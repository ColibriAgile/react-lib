/** Junta as classes válidas com espaço, ignorando `false`, `null`, `undefined` e texto vazio. */
export function classes(...lista: Array<string | false | null | undefined>): string {
    return lista.filter(Boolean).join(' ');
}
