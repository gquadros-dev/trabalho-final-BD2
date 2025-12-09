/**
 * Padrão de resposta da API
 * Todos os endpoints devem retornar neste formato
 */

export interface ApiResponse<T> {
    data: T
    isSuccess: true
}

export interface ApiError {
    errors: string[]
    isSuccess: false
}

export type ApiResult<T> = ApiResponse<T> | ApiError

