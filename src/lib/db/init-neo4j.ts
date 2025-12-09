/**
 * Script de inicialização do Neo4j
 * Cria constraints e índices necessários
 * 
 * Execute este script uma vez após subir o Neo4j:
 * npx tsx src/lib/db/init-neo4j.ts
 */

import neo4jDriver from './neo4j'

async function initNeo4j() {
    const session = neo4jDriver.session()

    try {
        console.log('🚀 Inicializando Neo4j...')

        // Constraints (garantem unicidade)
        console.log('📌 Criando constraints...')

        await session.run(`
      CREATE CONSTRAINT user_id IF NOT EXISTS 
      FOR (u:User) REQUIRE u.id IS UNIQUE
    `)
        console.log('✅ Constraint: user.id')

        await session.run(`
      CREATE CONSTRAINT user_username IF NOT EXISTS 
      FOR (u:User) REQUIRE u.username IS UNIQUE
    `)
        console.log('✅ Constraint: user.username')

        await session.run(`
      CREATE CONSTRAINT user_email IF NOT EXISTS 
      FOR (u:User) REQUIRE u.email IS UNIQUE
    `)
        console.log('✅ Constraint: user.email')

        await session.run(`
      CREATE CONSTRAINT post_id IF NOT EXISTS 
      FOR (p:Post) REQUIRE p.id IS UNIQUE
    `)
        console.log('✅ Constraint: post.id')

        await session.run(`
      CREATE CONSTRAINT comment_id IF NOT EXISTS 
      FOR (c:Comment) REQUIRE c.id IS UNIQUE
    `)
        console.log('✅ Constraint: comment.id')

        // Índices (melhoram performance de queries)
        console.log('📊 Criando índices...')

        await session.run(`
      CREATE INDEX user_username_idx IF NOT EXISTS 
      FOR (u:User) ON (u.username)
    `)
        console.log('✅ Index: user.username')

        await session.run(`
      CREATE INDEX user_email_idx IF NOT EXISTS 
      FOR (u:User) ON (u.email)
    `)
        console.log('✅ Index: user.email')

        await session.run(`
      CREATE INDEX post_created_at_idx IF NOT EXISTS 
      FOR (p:Post) ON (p.createdAt)
    `)
        console.log('✅ Index: post.createdAt')

        await session.run(`
      CREATE INDEX comment_created_at_idx IF NOT EXISTS 
      FOR (c:Comment) ON (c.createdAt)
    `)
        console.log('✅ Index: comment.createdAt')

        console.log('✨ Neo4j inicializado com sucesso!')

    } catch (error) {
        console.error('❌ Erro ao inicializar Neo4j:', error)
        throw error
    } finally {
        await session.close()
    }
}

// Executa se chamado diretamente
initNeo4j()
    .then(() => {
        console.log('✅ Processo concluído')
        process.exit(0)
    })
    .catch((error) => {
        console.error('❌ Erro:', error)
        process.exit(1)
    })

export default initNeo4j

