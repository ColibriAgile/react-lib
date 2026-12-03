// Gerado de src/ por scripts/gerar-js.mjs. Não edite: mude o src e rode `pnpm build:js`.
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { classes } from './classes.js';
const TONS = {
    neutro: { icone: 'bi-info-circle' },
    sucesso: { classe: 'cm-notice--success', icone: 'bi-check-circle-fill' },
    aviso: { classe: 'cm-notice--warning', icone: 'bi-exclamation-triangle' },
    perigo: { classe: 'cm-notice--danger', icone: 'bi-exclamation-octagon' },
};
/**
 * Faixa de estado (`.cm-notice`): conexões e situações, como "Aberta agora, fecha às 23:30". Com `role="status"`, o
 * leitor de tela anuncia a mudança. Erro bloqueante usa o `Alert`.
 */
export function Notice({ children, tom = 'neutro', bloco = false, icone, urgente = false }) {
    const config = TONS[tom];
    return (_jsxs("div", { className: classes('cm-notice', config.classe, bloco && 'cm-notice--block'), role: urgente ? 'alert' : 'status', children: [_jsx("i", { className: `bi ${icone ?? config.icone}`, "aria-hidden": "true" }), _jsx("span", { children: children })] }));
}
/** Erro bloqueante (`.cm-alert`, `role="alert"`): título curto, a causa e o próximo passo. */
export function Alert({ titulo, children, aviso = false }) {
    return (_jsxs("div", { className: classes('cm-alert', aviso && 'cm-alert--warning'), role: "alert", children: [_jsx("i", { className: `bi ${aviso ? 'bi-exclamation-triangle' : 'bi-exclamation-octagon'}`, "aria-hidden": "true" }), _jsxs("div", { children: [_jsx("p", { children: _jsx("strong", { children: titulo }) }), _jsx("p", { children: children })] })] }));
}
