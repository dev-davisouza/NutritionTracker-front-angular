export interface ApiErrorResponse {
  timestamp: string;
  message: string;
  path: string;
  errorCode: string;
  rootCause?: string;
  details?: any;
  errors?: Record<string, string>; // Para ValidationErrorDetails
}

// Interface para o erro simples de login (legado)
export interface SimpleErrorResponse {
  error: string;
}