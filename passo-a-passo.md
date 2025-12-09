# Passo a Passo - Rede Social com Neo4j + Redis

## 📋 Visão Geral do Projeto

**Nome:** SocialGraph  
**Descrição:** Rede social completa com foco em relacionamentos (grafo social) e performance real-time  
**Stack Principal:**
- **Frontend + Backend:** Next.js 14+ (App Router)
- **Banco de Dados Principal:** Neo4j (Grafos)
- **Cache + Real-time:** Redis (Pub/Sub + Cache)
- **WebSocket:** Socket.io
- **Estilização:** Tailwind CSS
- **Linguagem:** TypeScript

**Padrões de Arquitetura:**
- MVC (Model-View-Controller)
- Repository Pattern
- Service Layer
- DTOs (Data Transfer Objects)

**Padrão de Response API:**
```typescript
// Sucesso
{
  data: T,
  isSuccess: true
}

// Erro
{
  errors: string[],
  isSuccess: false
}
```

---

## 🎯 Objetivos do Projeto

### Funcionalidades Principais
1. ✅ Autenticação (registro, login)
2. ✅ Perfil de usuário (bio, avatar, edição)
3. ✅ Feed infinito de posts
4. ✅ Criar posts (texto + imagem)
5. ✅ Curtir posts
6. ✅ Comentar posts
7. ✅ Seguir/deixar de seguir usuários
8. ✅ Sistema de recomendação de usuários (amigos em comum)
9. ✅ Notificações em tempo real (curtidas, comentários, novos seguidores)
10. ✅ Chat em tempo real (opcional/bonus)
11. ✅ Buscar usuários

### Funcionalidades Avançadas (Diferenciais)
- 🔥 Algoritmos de grafo (comunidades, PageRank)
- 🔥 Cache inteligente com invalidação automática
- 🔥 Rate limiting por usuário
- 🔥 Estatísticas em tempo real
- 🔥 Feed personalizado baseado em interações

---

## 📦 Fase 1: Setup Inicial do Projeto

### 1.1 Criar Projeto Next.js
```bash
npx create-next-app@latest social-graph
# ✅ TypeScript: Yes
# ✅ ESLint: Yes
# ✅ Tailwind CSS: Yes
# ✅ src/ directory: Yes
# ✅ App Router: Yes
# ✅ Import alias (@/*): Yes
```

### 1.2 Instalar Dependências

#### Banco de Dados
```bash
npm install neo4j-driver redis ioredis
npm install -D @types/redis
```

#### WebSocket
```bash
npm install socket.io socket.io-client
```

#### Validação e Utilidades
```bash
npm install zod bcryptjs jsonwebtoken
npm install -D @types/bcryptjs @types/jsonwebtoken
```

#### UI (opcional)
```bash
npm install lucide-react clsx tailwind-merge
```

### 1.3 Configurar Variáveis de Ambiente

Criar arquivo `.env.local`:
```env
# Neo4j
NEO4J_URI=neo4j://localhost:7687
NEO4J_USER=neo4j
NEO4J_PASSWORD=your_password

# Redis
REDIS_URL=redis://localhost:6379

# Auth
JWT_SECRET=your-super-secret-key-change-in-production

# App
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_SOCKET_URL=http://localhost:3000
```

### 1.4 Criar Estrutura de Pastas

```
src/
├── app/
│   ├── api/                    # API Routes
│   │   ├── auth/
│   │   ├── users/
│   │   ├── posts/
│   │   ├── feed/
│   │   └── socket/
│   ├── (auth)/                 # Rotas de autenticação
│   │   ├── login/
│   │   └── register/
│   ├── feed/                   # Feed principal
│   ├── profile/                # Perfil de usuário
│   │   └── [username]/
│   └── layout.tsx
│
├── lib/
│   ├── db/                     # Configuração dos bancos
│   │   ├── neo4j.ts
│   │   └── redis.ts
│   │
│   ├── repositories/           # Repository Pattern
│   │   ├── user.repository.ts
│   │   ├── post.repository.ts
│   │   ├── relationship.repository.ts
│   │   └── base.repository.ts
│   │
│   ├── services/               # Business Logic
│   │   ├── auth.service.ts
│   │   ├── user.service.ts
│   │   ├── post.service.ts
│   │   ├── feed.service.ts
│   │   ├── notification.service.ts
│   │   ├── recommendation.service.ts
│   │   └── cache.service.ts
│   │
│   ├── controllers/            # Controllers (API Handlers)
│   │   ├── auth.controller.ts
│   │   ├── user.controller.ts
│   │   ├── post.controller.ts
│   │   └── feed.controller.ts
│   │
│   ├── models/                 # Types e Interfaces
│   │   ├── user.model.ts
│   │   ├── post.model.ts
│   │   ├── comment.model.ts
│   │   └── response.model.ts
│   │
│   ├── dtos/                   # Data Transfer Objects
│   │   ├── auth.dto.ts
│   │   ├── user.dto.ts
│   │   └── post.dto.ts
│   │
│   ├── validators/             # Zod Schemas
│   │   ├── auth.validator.ts
│   │   ├── user.validator.ts
│   │   └── post.validator.ts
│   │
│   ├── middleware/             # Middlewares
│   │   ├── auth.middleware.ts
│   │   └── rate-limit.middleware.ts
│   │
│   ├── socket/                 # WebSocket
│   │   └── socket-server.ts
│   │
│   └── utils/                  # Utilidades
│       ├── response.util.ts
│       ├── error-handler.util.ts
│       └── jwt.util.ts
│
├── components/                 # React Components
│   ├── ui/                     # Componentes base
│   ├── feed/
│   ├── post/
│   ├── user/
│   └── layout/
│
└── hooks/                      # Custom Hooks
    ├── useAuth.ts
    ├── useFeed.ts
    └── useSocket.ts
```

---

## 📦 Fase 2: Configuração dos Bancos de Dados

### 2.1 Setup Neo4j

#### Opção 1: Local (Docker)
```bash
docker run \
  --name neo4j \
  -p 7474:7474 -p 7687:7687 \
  -e NEO4J_AUTH=neo4j/your_password \
  -v $HOME/neo4j/data:/data \
  neo4j:latest
```

#### Opção 2: Cloud (Neo4j Aura - RECOMENDADO)
1. Acessar https://neo4j.com/cloud/aura/
2. Criar conta gratuita
3. Criar novo banco
4. Copiar credenciais

### 2.2 Setup Redis

#### Opção 1: Local (Docker)
```bash
docker run \
  --name redis \
  -p 6379:6379 \
  -d redis:alpine
```

#### Opção 2: Cloud (Upstash - RECOMENDADO)
1. Acessar https://upstash.com/
2. Criar conta gratuita
3. Criar banco Redis
4. Copiar URL de conexão

### 2.3 Testar Conexões

Criar arquivo `src/lib/db/__tests__/connection.test.ts`:
```typescript
import neo4jDriver from '@/lib/db/neo4j'
import { redis } from '@/lib/db/redis'

async function testConnections() {
  // Testa Neo4j
  const session = neo4jDriver.session()
  await session.run('RETURN 1')
  await session.close()
  console.log('✅ Neo4j conectado')
  
  // Testa Redis
  await redis.ping()
  console.log('✅ Redis conectado')
}

testConnections()
```

---

## 📦 Fase 3: Modelagem de Dados

### 3.1 Schema Neo4j

Criar constraints e índices:
```cypher
// Constraints
CREATE CONSTRAINT user_id IF NOT EXISTS FOR (u:User) REQUIRE u.id IS UNIQUE;
CREATE CONSTRAINT user_username IF NOT EXISTS FOR (u:User) REQUIRE u.username IS UNIQUE;
CREATE CONSTRAINT user_email IF NOT EXISTS FOR (u:User) REQUIRE u.email IS UNIQUE;
CREATE CONSTRAINT post_id IF NOT EXISTS FOR (p:Post) REQUIRE p.id IS UNIQUE;
CREATE CONSTRAINT comment_id IF NOT EXISTS FOR (c:Comment) REQUIRE c.id IS UNIQUE;

// Índices
CREATE INDEX user_username_idx IF NOT EXISTS FOR (u:User) ON (u.username);
CREATE INDEX post_created_at_idx IF NOT EXISTS FOR (p:Post) ON (p.createdAt);
```

### 3.2 Modelo de Dados Neo4j

```cypher
// Usuário
(u:User {
  id: String,              // UUID
  username: String,        // único
  email: String,           // único
  passwordHash: String,
  bio: String,
  avatar: String,          // URL
  createdAt: DateTime,
  updatedAt: DateTime
})

// Post
(p:Post {
  id: String,              // UUID
  content: String,
  imageUrl: String,        // opcional
  createdAt: DateTime,
  updatedAt: DateTime
})

// Comentário
(c:Comment {
  id: String,              // UUID
  text: String,
  createdAt: DateTime
})

// Relacionamentos
(u1:User)-[:FOLLOWS {since: DateTime}]->(u2:User)
(u:User)-[:POSTED {timestamp: DateTime}]->(p:Post)
(u:User)-[:LIKES {timestamp: DateTime}]->(p:Post)
(u:User)-[:WROTE]->(c:Comment)-[:ON_POST]->(p:Post)
```

### 3.3 Padrão Redis

```typescript
// Cache de feeds
feed:user:{userId}:page:{page} -> JSON (TTL: 5min)

// Cache de perfil
profile:user:{userId} -> JSON (TTL: 10min)

// Estatísticas
stats:post:{postId} -> Hash {likes, comments, views}
stats:user:{userId} -> Hash {followers, following, posts}

// Sessions
session:{sessionId} -> Hash {userId, socketId, connectedAt}

// Usuários online
online:users -> Set[userId1, userId2, ...]

// Rate limiting
ratelimit:user:{userId}:{action} -> contador (TTL variável)

// Pub/Sub channels
user:{userId}:notifications -> canal de notificações
system:events -> eventos globais
```

---

## 📦 Fase 4: Implementação Base

### 4.1 Configurar Clientes dos Bancos

**Arquivos a criar:**
- `src/lib/db/neo4j.ts`
- `src/lib/db/redis.ts`

### 4.2 Criar Modelos e DTOs

**Arquivos a criar:**
- `src/lib/models/response.model.ts` (padrão de resposta)
- `src/lib/models/user.model.ts`
- `src/lib/models/post.model.ts`
- `src/lib/dtos/auth.dto.ts`
- `src/lib/dtos/user.dto.ts`
- `src/lib/dtos/post.dto.ts`

### 4.3 Criar Validators (Zod)

**Arquivos a criar:**
- `src/lib/validators/auth.validator.ts`
- `src/lib/validators/user.validator.ts`
- `src/lib/validators/post.validator.ts`

### 4.4 Criar Utilities

**Arquivos a criar:**
- `src/lib/utils/response.util.ts` (helpers para criar responses)
- `src/lib/utils/error-handler.util.ts`
- `src/lib/utils/jwt.util.ts`

---

## 📦 Fase 5: Repository Layer

### 5.1 Base Repository

**Arquivo:** `src/lib/repositories/base.repository.ts`

Criar classe base com métodos comuns para Neo4j.

### 5.2 Repositories Específicos

**Arquivos a criar:**
- `src/lib/repositories/user.repository.ts`
- `src/lib/repositories/post.repository.ts`
- `src/lib/repositories/relationship.repository.ts`

Cada repository contém apenas queries do Neo4j (sem lógica de negócio).

---

## 📦 Fase 6: Service Layer

### 6.1 Services

**Arquivos a criar:**
- `src/lib/services/auth.service.ts` (login, registro, validação JWT)
- `src/lib/services/user.service.ts` (CRUD usuários, busca)
- `src/lib/services/post.service.ts` (CRUD posts, curtidas, comentários)
- `src/lib/services/feed.service.ts` (feed com cache)
- `src/lib/services/recommendation.service.ts` (recomendações de usuários)
- `src/lib/services/notification.service.ts` (notificações real-time)
- `src/lib/services/cache.service.ts` (gerenciamento de cache Redis)

**Responsabilidades:**
- Lógica de negócio
- Orquestração de repositories
- Validação de regras
- Integração com cache
- Publicação de eventos (Pub/Sub)

---

## 📦 Fase 7: Controller Layer

### 7.1 Controllers

**Arquivos a criar:**
- `src/lib/controllers/auth.controller.ts`
- `src/lib/controllers/user.controller.ts`
- `src/lib/controllers/post.controller.ts`
- `src/lib/controllers/feed.controller.ts`

**Responsabilidades:**
- Receber requisições
- Validar input (Zod)
- Chamar services
- Retornar responses padronizadas
- Tratar erros

---

## 📦 Fase 8: API Routes (Next.js)

### 8.1 Autenticação

**Endpoints:**
- `POST /api/auth/register` - Criar conta
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Usuário atual

### 8.2 Usuários

**Endpoints:**
- `GET /api/users/[id]` - Buscar usuário
- `PUT /api/users/[id]` - Atualizar perfil
- `POST /api/users/[id]/follow` - Seguir usuário
- `DELETE /api/users/[id]/follow` - Deixar de seguir
- `GET /api/users/[id]/followers` - Seguidores
- `GET /api/users/[id]/following` - Seguindo
- `GET /api/users/search?q=` - Buscar usuários
- `GET /api/users/recommendations` - Usuários recomendados

### 8.3 Posts

**Endpoints:**
- `GET /api/posts` - Listar posts
- `POST /api/posts` - Criar post
- `GET /api/posts/[id]` - Buscar post
- `PUT /api/posts/[id]` - Editar post
- `DELETE /api/posts/[id]` - Deletar post
- `POST /api/posts/[id]/like` - Curtir
- `DELETE /api/posts/[id]/like` - Descurtir
- `GET /api/posts/[id]/comments` - Comentários
- `POST /api/posts/[id]/comments` - Adicionar comentário

### 8.4 Feed

**Endpoints:**
- `GET /api/feed?page=1` - Feed do usuário

---

## 📦 Fase 9: WebSocket (Real-time)

### 9.1 Configurar Socket.io Server

**Arquivo:** `src/lib/socket/socket-server.ts`

### 9.2 Eventos WebSocket

**Server → Client:**
- `notification` - Nova notificação
- `new_like` - Novo like em post do usuário
- `new_comment` - Novo comentário
- `new_follower` - Novo seguidor
- `user_online` - Usuário ficou online
- `user_offline` - Usuário ficou offline

**Client → Server:**
- `authenticate` - Autenticar socket
- `join_room` - Entrar em sala
- `leave_room` - Sair de sala

### 9.3 Integração Redis Pub/Sub

Configurar subscribers para canais Redis e emitir via Socket.io.

---

## 📦 Fase 10: Frontend (UI)

### 10.1 Páginas

**Criar:**
- `app/(auth)/login/page.tsx`
- `app/(auth)/register/page.tsx`
- `app/feed/page.tsx`
- `app/profile/[username]/page.tsx`

### 10.2 Componentes

**Criar:**
- `components/feed/FeedList.tsx`
- `components/feed/PostCard.tsx`
- `components/post/CreatePostForm.tsx`
- `components/post/CommentList.tsx`
- `components/user/UserCard.tsx`
- `components/user/FollowButton.tsx`
- `components/layout/Navbar.tsx`
- `components/notifications/NotificationDropdown.tsx`

### 10.3 Hooks

**Criar:**
- `hooks/useAuth.ts` - Autenticação
- `hooks/useFeed.ts` - Feed com infinite scroll
- `hooks/useSocket.ts` - WebSocket
- `hooks/useNotifications.ts` - Notificações

---

## 📦 Fase 11: Features Avançadas

### 11.1 Sistema de Recomendação

Implementar algoritmos:
- Amigos em comum
- Interesses similares
- PageRank (usuários mais influentes)

### 11.2 Cache Inteligente

Implementar:
- Cache de feeds
- Invalidação automática
- Prefetch de dados

### 11.3 Rate Limiting

Implementar:
- Limite de posts por hora
- Limite de likes por minuto
- Limite de follows por hora

### 11.4 Algoritmos de Grafo (BÔNUS)

Implementar:
- Detecção de comunidades (Louvain)
- Caminho mais curto entre usuários
- Centralidade (PageRank, Betweenness)

---

## 📦 Fase 12: Testes e Otimização

### 12.1 Testes

- Testar queries Neo4j
- Testar cache Redis
- Testar WebSocket
- Testar API endpoints

### 12.2 Otimizações

- Índices no Neo4j
- TTL adequados no Redis
- Lazy loading de imagens
- Infinite scroll otimizado

---

## 📦 Fase 13: Apresentação (09/12)

### 13.1 Preparar Demonstração

**Mostrar:**
1. ✅ Arquitetura (Neo4j + Redis + Next.js)
2. ✅ Modelagem de dados (grafos)
3. ✅ Queries Cypher interessantes
4. ✅ Sistema de cache
5. ✅ Real-time (WebSocket)
6. ✅ Feed funcionando
7. ✅ Sistema de recomendação
8. ✅ Performance (cache hit/miss)

### 13.2 Documentação

**Preparar:**
- README.md completo
- Diagramas de arquitetura
- Prints das queries Neo4j
- Métricas de performance

---

## 🎯 Cronograma Sugerido

### Aula 25/11 (Hoje) ✅ CONCLUÍDO
- ✅ Setup do projeto (Next.js + Docker Compose)
- ✅ Configurar bancos de dados (Neo4j + Redis)
- ✅ Criar estrutura base (Models, DTOs, Validators, Utilities)
- ✅ Implementar autenticação (register, login, me)
- ✅ Implementar relacionamentos (seguir/deixar de seguir)
- ✅ Implementar posts (CRUD completo + likes + comentários)
- ✅ Implementar feed (com cache Redis)
- ✅ Configurar WebSocket (Socket.io + Redis Pub/Sub)
- ✅ Swagger/OpenAPI para documentação
- ✅ Documentação de testes

### Aula 02/12
- ⏳ Frontend completo (Hooks, Components, Pages)
- ⏳ Sistema de recomendação
- ⏳ Rate limiting

### Até 09/12
- ⏳ Testes automatizados
- ⏳ Algoritmos de grafo avançados (opcional)
- ⏳ Otimizações finais
- ⏳ Preparar apresentação

---

## 📚 Recursos Úteis

### Documentação
- Neo4j Cypher: https://neo4j.com/docs/cypher-manual/
- Redis Commands: https://redis.io/commands/
- Socket.io Docs: https://socket.io/docs/
- Next.js Docs: https://nextjs.org/docs

### Exemplos de Queries
Ver arquivo `queries-neo4j.md` (será criado)

### Troubleshooting
Ver arquivo `troubleshooting.md` (será criado)