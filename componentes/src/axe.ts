import axe from 'axe-core';

/** Roda o axe-core no container e falha com a lista de violações `critical` e `serious` (RNF-02). */
export async function conferirAcessibilidade(container: Element): Promise<void> {
    const resultado = await axe.run(container, { resultTypes: ['violations'] });
    const graves = resultado.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious');
    if (graves.length > 0) {
        const lista = graves.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
        throw new Error(`Violações do axe:\n${lista.join('\n')}`);
    }
}
