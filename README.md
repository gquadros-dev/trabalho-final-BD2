# SocialGraph - Rede Social com Neo4j + Redis

Rede social completa com foco em relacionamentos (grafo social) e performance real-time.

## 🚀 Stack Tecnológica

- **Frontend/Backend:** Next.js 14+ (App Router)
- **Banco de Dados:** Neo4j (Grafos)
- **Cache + Real-time:** Redis (Pub/Sub + Cache)
- **WebSocket:** Socket.io
- **Linguagem:** TypeScript
- **Estilização:** Tailwind CSS

## 📋 Pré-requisitos

- Docker e Docker Compose instalados
- Node.js 20+ (se rodar localmente)

## 🏃 Como Rodar o Projeto

### Opção 1: Docker Compose (Recomendado)

Tudo roda com um único comando:

```bash
# Subir todos os serviços (Neo4j, Redis e Next.js)
docker compose up -d

# Aguardar alguns segundos para os serviços iniciarem, depois inicializar o banco
npm run init-db

# Ver logs
docker compose logs -f nextjs
```

O projeto estará disponível em:
- **Next.js:** http://localhost:3000
- **Neo4j Browser:** http://localhost:7474
- **Redis:** localhost:6379

### Opção 2: Local (sem Docker)

```bash
# Instalar dependências
npm install

# Subir Neo4j e Redis manualmente (ou usar Docker apenas para eles)
docker compose up -d neo4j redis

# Inicializar banco de dados
npx tsx src/lib/db/init-neo4j.ts

# Rodar Next.js
npm run dev
```

## 🔧 Configuração

### Variáveis de Ambiente

As variáveis de ambiente estão configuradas no `docker-compose.yml`. Para desenvolvimento local, crie um arquivo `.env` ou `.env.local` baseado no `.env.example`:

```bash
# Copie o arquivo de exemplo
cp .env.example .env

# Edite o arquivo .env e adicione suas credenciais
```

**Importante:** Para usar upload de imagens, você precisa configurar o Cloudinary. Veja o guia completo em [`CLOUDINARY_SETUP.md`](./CLOUDINARY_SETUP.md).

### Configuração Rápida do Cloudinary

1. Crie uma conta gratuita em https://cloudinary.com
2. Obtenha suas credenciais no Dashboard
3. Adicione no arquivo `.env`:
   ```env
   CLOUDINARY_CLOUD_NAME=seu-cloud-name
   CLOUDINARY_API_KEY=sua-api-key
   CLOUDINARY_API_SECRET=seu-api-secret
   ```
4. Reinicie o servidor

Veja [`CLOUDINARY_SETUP.md`](./CLOUDINARY_SETUP.md) para instruções detalhadas.

## 📁 Estrutura do Projeto

```
src/
├── app/                    # Next.js App Router
│   ├── api/               # API Routes
│   │   └── auth/          # Endpoints de autenticação
│   ├── layout.tsx         # Layout raiz
│   └── page.tsx           # Página inicial
│
├── lib/                   # Lógica da aplicação
│   ├── db/               # Configuração dos bancos
│   ├── repositories/     # Acesso a dados (Neo4j)
│   ├── services/         # Lógica de negócio
│   ├── controllers/      # Handlers HTTP
│   ├── models/           # Tipos e interfaces
│   ├── dtos/             # Data Transfer Objects
│   ├── validators/       # Schemas Zod
│   ├── middleware/       # Middlewares
│   └── utils/            # Utilitários
│
├── components/            # Componentes React
└── hooks/                # Custom Hooks
```

## 🎯 Funcionalidades Implementadas

### ✅ Autenticação
- [x] Registro de usuário
- [x] Login
- [x] Validação de token (GET /api/auth/me)

### ⏳ Em Desenvolvimento
- [ ] Perfil de usuário
- [ ] Posts
- [ ] Feed
- [ ] Seguir/deixar de seguir
- [ ] Curtir/comentar
- [ ] Notificações em tempo real

## 📚 Documentação

- **`guia-como-trabalhar.md`** - Manual completo para colaboradores
- **`passo-a-passo.md`** - Roadmap do projeto
- **`implementacoes.md`** - Checklist de tarefas
- **`changelog.md`** - Histórico de mudanças
- **`SCRIPTS-BANCO-DADOS.md`** - Scripts e schema do Neo4j (DDL equivalente)
- **`VERIFICACAO-PROPOSTA.md`** - Verificação de atendimento aos requisitos
- **`CLOUDINARY_SETUP.md`** - Guia de configuração do Cloudinary

## 🧪 Testando a API

### Registrar usuário
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "123456"
  }'
```

### Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "123456"
  }'
```

### Buscar usuário atual
```bash
curl -X GET http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

## 🐳 Comandos Docker Úteis

```bash
# Parar todos os serviços
docker compose down

# Parar e remover volumes (limpar dados)
docker compose down -v

# Ver logs de um serviço específico
docker compose logs -f neo4j
docker compose logs -f redis
docker compose logs -f nextjs

# Reiniciar um serviço
docker compose restart nextjs
```

## 📊 Modelo de Dados (Neo4j)

### Nós (Nodes)
- **User**: `{id, username, email, passwordHash, bio, avatar, createdAt, updatedAt}`
- **Post**: `{id, content, imageUrl, createdAt, updatedAt}`
- **Comment**: `{id, text, createdAt}`

### Relacionamentos (Relationships)
- `(User)-[:FOLLOWS {since}]->(User)`
- `(User)-[:POSTED {timestamp}]->(Post)`
- `(User)-[:LIKES {timestamp}]->(Post)`
- `(User)-[:WROTE]->(Comment)-[:ON_POST]->(Post)`

## 🔒 Segurança

- Senhas são hasheadas com bcrypt (10 rounds)
- Tokens JWT com expiração de 7 dias
- Validação de inputs com Zod
- Constraints no Neo4j garantem unicidade

## 📝 Padrão de Resposta da API

### Sucesso
```json
{
  "data": { ... },
  "isSuccess": true
}
```

### Erro
```json
{
  "errors": ["Mensagem de erro"],
  "isSuccess": false
}
```

## 🤝 Contribuindo

Leia o arquivo `guia-como-trabalhar.md` antes de começar a contribuir.

## 📄 Licença

Este é um projeto acadêmico para a disciplina de Banco de Dados 2.

---

**Desenvolvido com ❤️ para o trabalho final de BD2**
