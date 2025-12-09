import { error } from './response.util'

export class AppError extends Error {
    constructor(
        message: string,
        public statusCode: number = 400,
        public isOperational: boolean = true
    ) {
        super(message)
        Object.setPrototypeOf(this, AppError.prototype)
    }
}

export function handleError(err: unknown) {
    console.error('Error:', err)

    if (err instanceof AppError) {
        return error([err.message])
    }

    if (err instanceof Error) {
        return error([err.message])
    }

    return error(['Erro interno do servidor'])
}

