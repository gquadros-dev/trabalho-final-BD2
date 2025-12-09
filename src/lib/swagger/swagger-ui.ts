import swaggerJsdoc from 'swagger-jsdoc'
import { swaggerOptions } from './swagger.config'

let cachedSpec: any = null

export async function getSwaggerSpec() {
    if (cachedSpec) {
        return cachedSpec
    }

    // Gera o spec dinamicamente
    cachedSpec = swaggerJsdoc(swaggerOptions)
    return cachedSpec
}

