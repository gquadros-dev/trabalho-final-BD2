import { ApiError, ApiResponse } from '@/lib/models/response.model'

export function success<T>(data: T): ApiResponse<T> {
    return {
        data,
        isSuccess: true
    }
}

export function error(errors: string[]): ApiError {
    return {
        errors,
        isSuccess: false
    }
}

