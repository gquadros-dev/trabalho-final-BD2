import neo4jDriver from '@/lib/db/neo4j'
import { Session } from 'neo4j-driver'

export abstract class BaseRepository {
    /**
     * Obtém uma sessão do Neo4j
     * IMPORTANTE: Sempre feche a sessão após usar!
     */
    protected getSession(): Session {
        return neo4jDriver.session()
    }

    /**
     * Executa uma query e fecha a sessão automaticamente
     */
    protected async runQuery<T>(
        query: string,
        params?: Record<string, any>
    ): Promise<T[]> {
        const session = this.getSession()

        try {
            const result = await session.run(query, params)
            return result.records.map(record => {
                const keys = record.keys
                const obj: any = {}
                keys.forEach(key => {
                    obj[key] = record.get(key)
                })
                return obj as T
            })
        } finally {
            await session.close()
        }
    }
}

