import React, {useState} from "react";
import {IconButton, InputAdornment, TextField} from "@mui/material";
import {useTranslation} from "react-i18next";
import {propsCampo} from "../muiCompat";

// No MUI 9 o `slotProps` do campo substitui o que veio de fora; junta os dois para não perder `htmlInput` etc.
const mesclar = (extra, props) => (extra.slotProps ? {slotProps: {...props.slotProps, ...extra.slotProps}} : extra);

// Campo de senha com alternância de visibilidade acionável por teclado.
export default function PasswordInput(props) {
    const {t} = useTranslation();
    const [visible, setVisible] = useState(false);
    const label = visible ? t("login.ocultar-senha", "Ocultar senha") : t("login.mostrar-senha", "Mostrar senha");

    return (
        <TextField
            {...props}
            type={visible ? "text" : "password"}
            {...mesclar(propsCampo({input: {
                ...props.InputProps,
                ...props.slotProps?.input,
                endAdornment: (
                    <InputAdornment position="end">
                        <IconButton
                            size="small"
                            onClick={() => setVisible(!visible)}
                            aria-label={label}
                            aria-pressed={visible}
                            title={label}
                            edge="end"
                        >
                            <i className={`bi ${visible ? "bi-eye-slash" : "bi-eye"}`} aria-hidden="true"/>
                        </IconButton>
                    </InputAdornment>
                ),
            }}), props)}
        />
    );
}
