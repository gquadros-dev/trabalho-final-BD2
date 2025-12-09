import neo4j from 'neo4j-driver'

const uri = process.env.NEO4J_URI || 'neo4j://localhost:7687'
const user = process.env.NEO4J_USER || 'neo4j'
const password = process.env.NEO4J_PASSWORD || 'socialgraph123'

if (!uri || !user || !password) {
    throw new Error('Neo4j credentials are missing. Check your environment variables.')
}

// Criar driver do Neo4j
const driver = neo4j.driver(uri, neo4j.auth.basic(user, password))

// Testar conexão ao inicializar
driver.getServerInfo()
    .then((serverInfo) => {
        console.log('✅ Neo4j conectado:', serverInfo)
    })
    .catch((error) => {
        console.error('❌ Erro ao conectar ao Neo4j:', error)
    })

// Fechar conexão ao encerrar processo
process.on('beforeExit', async () => {
    await driver.close()
})

export default driver

