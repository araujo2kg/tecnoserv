export const messages: Record<string, string> = {
	EMAIL_TAKEN: 'Já existe uma conta com esse e-mail.',
	INVALID_CREDENTIALS: 'E-mail ou senha incorretos.',
	UNAUTHENTICATED: 'A sessão expirou. Entre novamente.',
	FORBIDDEN: 'O seu perfil não tem permissão para essa ação.',
	ORIGIN_DENIED: 'A origem da solicitação não foi autorizada.',
	CSRF_DENIED: 'A sessão não pôde validar a solicitação. Entre novamente.',
	INVALID_INPUT: 'Revise os campos e tente novamente.',
	NOT_FOUND: 'O registro não foi encontrado.',
	STALE_ORDER: 'A ordem foi alterada. Recarregue os dados e tente novamente.',
	ORDER_CLOSED: 'A ordem já foi encerrada.',
	INVALID_TRANSITION: 'Esta mudança de status não está disponível.',
	IDEMPOTENCY_CONFLICT: 'Esta tentativa já foi associada a outro conteúdo.',
	TOO_MANY_ATTEMPTS:
		'Muitas tentativas. Aguarde alguns minutos e tente novamente.',
};
export const fallback =
	'Não foi possível concluir a solicitação. Tente novamente.';
