/**
 * Script do tema do kit (DEC-08): roda no `<head>`, antes de o `<body>` existir.
 * Usa a escolha gravada em `cm-theme`; sem escolha ou com o armazenamento bloqueado, usa a preferência do sistema.
 */
export const SCRIPT_TEMA =
    "try { var t = localStorage.getItem('cm-theme') } catch (e) {}; if (t !== 'dark' && t !== 'light') t = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; document.documentElement.setAttribute('data-theme', t)";

/** `<script>` em linha com o texto constante `SCRIPT_TEMA` (único uso de `dangerouslySetInnerHTML`, QA-05). */
export function ScriptTema() {
    return <script dangerouslySetInnerHTML={{ __html: SCRIPT_TEMA }} />;
}
