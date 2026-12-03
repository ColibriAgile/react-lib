import { useId } from 'react';

import { CopyableCode, type TextosCopiar } from './CopyButton';
import { Notice } from './Notice';

export interface TextosSegredo {
    /** O aviso acima dos valores. */
    aviso: string;
}

export const TEXTOS_SEGREDO_PADRAO: TextosSegredo = {
    aviso: 'Copie agora e guarde num lugar seguro. Por segurança, o segredo não aparece de novo; se perder, gere outro.',
};

export interface ValorDoSegredo {
    /** Rótulo do valor (ex.: "Client ID", "Client secret", "Endereço do token"). */
    rotulo: string;
    valor: string;
}

export interface OneTimeSecretProps {
    /**
     * Os valores da resposta, na ordem em que o integrador usa: o `clientId` e o `clientSecret` (e o `tokenUrl`) do
     * `SistemaCriado`, o `segredo` do `WebhookCriado` ou do `SegredoGerado`.
     */
    valores: readonly ValorDoSegredo[];
    textos?: Partial<TextosSegredo>;
    textosCopiar?: Partial<TextosCopiar>;
}

function Valor({ rotulo, valor, textosCopiar }: ValorDoSegredo & { textosCopiar?: Partial<TextosCopiar> }) {
    const id = useId();
    return (
        <div className="cm-field" role="group" aria-labelledby={id}>
            <span className="cm-field__label" id={id}>
                {rotulo}
            </span>
            <CopyableCode valor={valor} umaLinha textos={textosCopiar} />
        </div>
    );
}

/**
 * Segredo que a API mostra uma vez só, na resposta da criação ou da troca (`clientSecret`, `segredo` do webhook): o
 * aviso de que não aparece de novo e cada valor em fonte mono com o botão de copiar, como os códigos de recuperação.
 */
export function OneTimeSecret({ valores, textos, textosCopiar }: OneTimeSecretProps) {
    const t = { ...TEXTOS_SEGREDO_PADRAO, ...textos };
    return (
        <div className="cr-segredo">
            <Notice tom="aviso" bloco>
                {t.aviso}
            </Notice>
            {valores.map((item) => (
                <Valor key={item.rotulo} {...item} textosCopiar={textosCopiar} />
            ))}
        </div>
    );
}
