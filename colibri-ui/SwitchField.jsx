import React from "react";

// Chave liga/desliga da linha Colibri UI (DESIGN.md, seção 7): marcação .cm-switch sobre
// input[type="checkbox"] com role="switch" e o estado escrito ao lado (aria-hidden).
export function Switch({
    checked,
    onChange,
    name,
    ariaLabel,
    ariaLabelledBy,
    ariaDescribedBy,
    on = "Sim",
    off = "Não",
    disabled = false,
}) {
    return (
        <label className="cm-switch">
            <input
                type="checkbox"
                role="switch"
                name={name}
                checked={!!checked}
                disabled={disabled}
                aria-label={ariaLabel}
                aria-labelledby={ariaLabelledBy}
                aria-describedby={ariaDescribedBy}
                onChange={(e) => onChange(e.target.checked, e)}
            />
            <span aria-hidden="true">{checked ? on : off}</span>
        </label>
    );
}

// Chave liga/desliga em formulário (.cm-field), com rótulo acima, estado ao lado e dica opcional.
export default function SwitchField({id, label, hint, nested = false, className, ...switchProps}) {
    const classes = ["cm-field", nested ? "cm-field--nested" : "", className].filter(Boolean).join(" ");
    const labelId = `${id}-rotulo`;
    const hintId = hint ? `${id}-dica` : undefined;
    return (
        <div className={classes}>
            <span className="cm-field__label" id={labelId}>{label}</span>
            <Switch {...switchProps} ariaLabelledBy={labelId} ariaDescribedBy={hintId}/>
            {hint && <span className="cm-field__hint" id={hintId}>{hint}</span>}
        </div>
    );
}
