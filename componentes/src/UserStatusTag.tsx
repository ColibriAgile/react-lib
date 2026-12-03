import { Tag, type TomEtiqueta } from './Tag';

/** Situação do acesso de uma pessoa: `SituacaoOperador` no contrato do admin e `SituacaoUsuario` no do portal. */
export type SituacaoAcesso = 'ativo' | 'desativado';

export const SITUACOES_ACESSO: readonly SituacaoAcesso[] = ['ativo', 'desativado'];

export const ROTULOS_ACESSO_PADRAO: Record<SituacaoAcesso, string> = {
    ativo: 'Ativo',
    desativado: 'Desativado',
};

/** Ativo em sucesso; desativado apagado (a pessoa não entra, mas nada está errado). */
export const TOM_DO_ACESSO: Record<SituacaoAcesso, TomEtiqueta> = {
    ativo: 'sucesso',
    desativado: 'apagada',
};

export interface UserStatusTagProps {
    situacao: SituacaoAcesso;
    /** Rótulos de outro idioma ou de outro gênero (ex.: "Ativa"); o que faltar fica no padrão. */
    rotulos?: Partial<Record<SituacaoAcesso, string>>;
}

/** Etiqueta da situação de um operador (admin) ou de um usuário da loja (portal). */
export function UserStatusTag({ situacao, rotulos }: UserStatusTagProps) {
    return <Tag tom={TOM_DO_ACESSO[situacao]}>{rotulos?.[situacao] ?? ROTULOS_ACESSO_PADRAO[situacao]}</Tag>;
}
