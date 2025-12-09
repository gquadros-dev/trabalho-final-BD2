import { getSwaggerSpec } from '@/lib/swagger/swagger-ui'
import { NextRequest } from 'next/server'

export async function GET(req: NextRequest) {
    const spec = await getSwaggerSpec()

    return new Response(JSON.stringify(spec, null, 2), {
        headers: {
            'Content-Type': 'application/json',
        },
    })
}

