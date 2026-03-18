// Mensagens padrão por status HTTP
export const HTTP_STATUS_MESSAGES: Record<number, string> = {
  0: 'Não foi possível conectar ao servidor. Verifique sua internet.',
  400: 'Requisição inválida. Verifique os dados enviados.',
  401: 'Faça login para continuar.',
  403: 'Você não tem permissão para esta ação.',
  404: 'Recurso não encontrado.',
  409: 'Conflito de dados. Já existe um registro com estas informações.',
  422: 'Dados inválidos. Verifique as informações.',
  429: 'Muitas requisições. Aguarde um momento e tente novamente.',
  500: 'Erro interno no servidor. Tente novamente mais tarde.',
  502: 'Servidor temporariamente indisponível. Tente novamente.',
  503: 'Serviço indisponível. Tente novamente mais tarde.',
  504: 'Tempo limite excedido. Tente novamente.',
};