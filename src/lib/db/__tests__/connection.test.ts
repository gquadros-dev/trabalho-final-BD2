/**
 * Script de teste de conexão
 * Testa se Neo4j e Redis estão conectados corretamente
 * 
 * Execute: npm run test-connections
 */

import neo4jDriver from '../neo4j'
import { redis } from '../redis'

async function testConnections() {
    console.log('🧪 Testando conexões...\n')

    // Testa Neo4j
    try {
        const session = neo4jDriver.session()
        const result = await session.run('RETURN 1 as test')
        await session.close()
        console.log('✅ Neo4j conectado com sucesso!')
        console.log('   Resultado:', result.records[0].get('test').toNumber())
    } catch (error) {
        console.error('❌ Erro ao conectar ao Neo4j:', error)
        process.exit(1)
    }

    // Testa Redis
    try {
        const result = await redis.ping()
        if (result === 'PONG') {
            console.log('✅ Redis conectado com sucesso!')
        } else {
            throw new Error('Resposta inesperada do Redis')
        }
    } catch (error) {
        console.error('❌ Erro ao conectar ao Redis:', error)
        process.exit(1)
    }

    console.log('\n✨ Todas as conexões estão funcionando!')
    process.exit(0)
}

testConnections()

