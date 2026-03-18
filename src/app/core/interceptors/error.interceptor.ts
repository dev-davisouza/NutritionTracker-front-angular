// src/app/core/interceptors/error.interceptor.ts
import { inject } from '@angular/core';
import { HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { ToastService } from '../services/toast.service';
import { HTTP_STATUS_MESSAGES } from '@/app/shared/constants/HTTP_STATUS_MESSAGES.constants';
import { ApiErrorResponse, SimpleErrorResponse } from './interceptorErrorTypes.interface';

// Cache para controlar quais toasts já foram exibidos
const shownErrorCache = new Set<string>();

// Mapeamento de mensagens de erro técnicas para mensagens amigáveis
const ERROR_MESSAGE_MAP: Record<string, (apiError: ApiErrorResponse) => string> = {
  // Erros de validação de campos específicos
  MALFORMED_JSON: (apiError) => {
    const message = apiError.message || '';

    // Detectar erro específico de Gender vazio
    if (message.includes('Cannot coerce empty String') && message.includes('Gender')) {
      return 'O campo "Gênero" é obrigatório. Por favor, selecione uma opção.';
    }

    // Detectar erro de data inválida
    if (message.includes('LocalDate') || message.includes('LocalDateTime')) {
      return 'Formato de data inválido. Use o formato dd/mm/aaaa.';
    }

    // Detectar erro de enum inválido
    if (message.includes('not one of the values accepted for Enum class')) {
      const match = message.match(/Enum class: \[?(.*?)\]?/);
      const enumValues = match ? match[1] : '';
      return `Valor inválido. Valores aceitos: ${enumValues}`;
    }

    return 'Alguns campos estão com formato inválido. Verifique os dados e tente novamente.';
  },

  VALIDATION_ERROR: (apiError) => {
    if (apiError.details && typeof apiError.details === 'object') {
      // Se tiver detalhes específicos por campo, podemos processar
      const firstError = Object.entries(apiError.details)[0];
      if (firstError) {
        const [field, message] = firstError;
        return `Campo "${field}": ${message}`;
      }
    }
    return 'Existem erros de validação nos dados enviados.';
  },

  CONSTRAINT_VIOLATION: (apiError) => {
    return 'Alguns campos não atendem aos requisitos mínimos.';
  },

  MISSING_PARAMETER: (apiError) => {
    const match = apiError.message.match(/Parâmetro obrigatório ausente: (\w+)/);
    if (match) {
      return `O parâmetro "${match[1]}" é obrigatório.`;
    }
    return apiError.message;
  },

  TYPE_MISMATCH: (apiError) => {
    const match = apiError.message.match(/Parâmetro '(\w+)' deveria ser do tipo (\w+)/);
    if (match) {
      return `O campo "${match[1]}" deve ser do tipo ${match[2].toLowerCase()}.`;
    }
    return apiError.message;
  },

  DATA_CONFLICT: (apiError) => {
    if (apiError.message.includes('email')) {
      return 'Este email já está cadastrado. Tente outro ou faça login.';
    }
    if (apiError.message.includes('username')) {
      return 'Este nome de usuário já está em uso. Escolha outro.';
    }
    if (apiError.message.includes('food') || apiError.message.includes('alimento')) {
      return 'Já existe um alimento com este nome.';
    }
    return apiError.message;
  },

  // ========== NOVOS CÓDIGOS DE ERRO DE AUTENTICAÇÃO ==========
  INVALID_CREDENTIALS: (apiError) => {
    // Se tiver erros por campo, extraímos a mensagem específica
    if (apiError.errors) {
      if (apiError.errors['email']) {
        return apiError.errors['email'];
      }
      if (apiError.errors['password']) {
        return apiError.errors['password'];
      }
    }
    return 'Email ou senha incorretos.';
  },

  USER_NOT_FOUND: (apiError) => {
    if (apiError.errors && apiError.errors['email']) {
      return apiError.errors['email'];
    }
    return 'Usuário não encontrado.';
  },

  USER_DISABLED: () => 'Sua conta está desativada. Entre em contato com o suporte.',

  USER_LOCKED: () => 'Sua conta está bloqueada. Entre em contato com o suporte.',

  // ========== FIM DOS NOVOS CÓDIGOS ==========

  JWT_EXPIRED: () => 'Sua sessão expirou. Faça login novamente.',

  JWT_INVALID: () => 'Sua sessão é inválida. Faça login novamente.',

  ACCESS_DENIED: () => 'Você não tem permissão para acessar este recurso.',

  RESOURCE_NOT_FOUND: (apiError) => {
    // Tratamento especial para "Meta ativa não encontrada"
    if (apiError.message.includes('Meta ativa') || apiError.message.includes('Goal')) {
      return '🏋️ Você ainda não definiu uma meta! Que tal criar uma agora para acompanhar seu progresso?';
    }

    if (apiError.message.includes('Usuário')) {
      return 'Usuário não encontrado.';
    }
    if (apiError.message.includes('Alimento') || apiError.message.includes('Food')) {
      return 'Alimento não encontrado.';
    }
    if (apiError.message.includes('Refeição') || apiError.message.includes('Meal')) {
      return 'Refeição não encontrada.';
    }
    if (apiError.message.includes('Log diário') || apiError.message.includes('DailyLog')) {
      return 'Registro diário não encontrado.';
    }
    return apiError.message;
  },

  ENDPOINT_NOT_FOUND: () => 'Página não encontrada. Verifique a URL.',

  METHOD_NOT_ALLOWED: () => 'Operação não permitida para este recurso.',

  UNSUPPORTED_MEDIA_TYPE: () => 'Formato de dados não suportado.',

  DATABASE_ERROR: () => 'Erro no banco de dados. Tente novamente mais tarde.',

  INTERNAL_SERVER_ERROR: () => 'Erro interno no servidor. Nossa equipe foi notificada.',
};

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const toastService = inject(ToastService);

  return next(req).pipe(
    catchError((error) => {
      let errorMessage = 'Ocorreu um erro inesperado';
      let errorTitle = 'Erro';
      let fieldErrors: Record<string, string> | null = null;

      // ✅ FLAG PARA CONTROLAR SE DEVE MOSTRAR O TOAST
      let shouldShowToast = true;
      
      // Chave única para identificar este erro (combinação de URL + status + mensagem)
      let errorKey = '';

      console.error('🔥 HTTP Error:', {
        url: error.url,
        status: error.status,
        error: error.error,
      });

      // ⚠️ NÃO MOSTRAR TOAST PARA ERROS DE AUTENTICAÇÃO (serão tratados pelo componente)
      if (req.url.includes('/auth/login') && error.status === 401) {
        shouldShowToast = false;
      }

      // ❌ NÃO mostrar toast para 404 da meta ativa
      if (
        req.url.includes('/progress/goals/active') &&
        error.status === 404
      ) {
        shouldShowToast = false;
      }

      // Se a API retornou uma resposta estruturada
      if (error.error && typeof error.error === 'object') {
        // Primeiro, verifica se é o formato simples { "error": "..." } (legado)
        const simpleError = error.error as SimpleErrorResponse;

        // Se for o formato simples com campo 'error'
        if (simpleError.error && !('timestamp' in error.error)) {
          errorMessage = simpleError.error;
          console.log('📦 Erro simples:', errorMessage);
        } else {
          // Se for o formato ApiErrorResponse completo
          const apiError = error.error as ApiErrorResponse;
          console.log('📦 API Error:', apiError);

          // Se for ValidationErrorDetails com erros por campo
          if (apiError.errors && Object.keys(apiError.errors).length > 0) {
            fieldErrors = apiError.errors;
            console.table(apiError.errors);

            // Pega o primeiro erro para mostrar no toast
            const firstField = Object.keys(apiError.errors)[0];
            errorMessage = apiError.errors[firstField];
            errorTitle = 'Erro de validação';
          }
          // Usa o mapeamento de mensagens amigáveis
          else if (apiError.errorCode && ERROR_MESSAGE_MAP[apiError.errorCode]) {
            errorMessage = ERROR_MESSAGE_MAP[apiError.errorCode](apiError);

            // Define título baseado no código do erro
            switch (apiError.errorCode) {
              case 'VALIDATION_ERROR':
              case 'CONSTRAINT_VIOLATION':
              case 'TYPE_MISMATCH':
              case 'MALFORMED_JSON':
                errorTitle = 'Dados inválidos';
                break;
              case 'INVALID_CREDENTIALS':
              case 'USER_NOT_FOUND':
              case 'USER_DISABLED':
              case 'USER_LOCKED':
                errorTitle = 'Falha na autenticação';
                break;
              case 'JWT_EXPIRED':
              case 'JWT_INVALID':
                errorTitle = 'Sessão expirada';
                break;
              case 'ACCESS_DENIED':
                errorTitle = 'Acesso negado';
                break;
              case 'RESOURCE_NOT_FOUND':
              case 'ENDPOINT_NOT_FOUND':
                errorTitle = 'Não encontrado';

                // Tratamento especial para Meta ativa não encontrada
                if (apiError.message?.includes('Meta ativa') || apiError.message?.includes('Goal')) {
                  errorTitle = '🏋️ Meta não definida';
                  errorMessage = 'Você ainda não definiu uma meta! Que tal criar uma agora?';
                  
                  // Criar chave única para este tipo de erro
                  errorKey = `META_NOT_FOUND_${error.url}`;
                }
                break;
              case 'DATA_CONFLICT':
                errorTitle = 'Conflito de dados';
                break;
              case 'MISSING_PARAMETER':
                if (apiError.message.includes('startDate') || apiError.message.includes('endDate')) {
                  errorTitle = 'Erro na requisição';
                  errorMessage = 'Parâmetros de data incorretos. Tente novamente.';
                } else {
                  errorMessage = apiError.message;
                }
                break;
              default:
                errorTitle = 'Erro';
            }
          } else {
            // Fallback para a mensagem da API
            errorMessage = apiError.message || errorMessage;
          }
        }
      } else {
        // Fallback para erros não estruturados
        errorMessage =
          HTTP_STATUS_MESSAGES[error.status] ||
          error.error?.message ||
          error.statusText ||
          `Erro ${error.status}`;

        // Define título baseado no status
        if (error.status === 401) errorTitle = 'Não autorizado';
        else if (error.status === 403) errorTitle = 'Acesso negado';
        else if (error.status === 404) errorTitle = 'Não encontrado';
        else if (error.status === 409) errorTitle = 'Conflito';
        else if (error.status >= 500) errorTitle = 'Erro no servidor';
        
        // Criar chave genérica para erros HTTP
        errorKey = `HTTP_${error.status}_${error.url}`;
      }

      // Log do erro para debug
      console.error(`📋 ${errorTitle}:`, {
        status: error.status,
        message: errorMessage,
        fieldErrors,
        originalError: error.error,
        shouldShowToast,
        errorKey,
      });

      // ✅ VERIFICAR SE ESTE ERRO JÁ FOI MOSTRADO
      if (errorKey && shownErrorCache.has(errorKey)) {
        shouldShowToast = false;
        console.log(`🔇 Erro já foi mostrado anteriormente: ${errorKey}`);
      }

      // ✅ MOSTRAR TOAST APENAS SE shouldShowToast FOR true
      if (shouldShowToast) {
        // Adicionar ao cache antes de mostrar para evitar múltiplas exibições
        if (errorKey) {
          shownErrorCache.add(errorKey);
        }
        
        toastService.info(`${errorMessage} - ${errorTitle}`, 9000);
      }

      // Se houver erros de campo, podemos anexá-los ao erro para uso nos componentes
      if (fieldErrors) {
        error.fieldErrors = fieldErrors;
      }

      return throwError(() => error);
    }),
  );
};