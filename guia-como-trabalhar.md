# Guia: Como Trabalhar no Projeto SocialGraph

## 🎯 Visão Geral

Este documento contém **TODAS** as informações necessárias para qualquer membro do time contribuir com o projeto. Leia com atenção antes de começar a codar.

---

## 📚 Documentos Importantes

Antes de começar, familiarize-se com:

1. **`passo-a-passo.md`** - Roadmap completo do projeto
2. **`implementacoes.md`** - Checklist de tarefas
3. **`changelog.md`** - Histórico de mudanças
4. **Este documento** - Manual de como trabalhar

---

## 🏗️ Arquitetura do Projeto

### Padrões Utilizados

#### 1. MVC (Model-View-Controller)
```
Model      → Repositories (acesso a dados)
Controller → Controllers (lógica de requisição/resposta)
View       → Components React (UI)
```

#### 2. Repository Pattern
```
Controller → Service → Repository → Database
```

#### 3. Service Layer
```
- Controllers: Apenas lidam com HTTP
- Services: Contêm toda a lógica de negócio
- Repositories: Apenas queries ao banco
```

### Fluxo de uma Requisição

```
1. Request (HTTP/WebSocket)
   ↓
2. API Route (Next.js)
   ↓
3. Middleware (Auth, Validation, Rate Limit)
   ↓
4. Controller (extrai dados, chama service)
   ↓
5. Service (lógica de negócio, orquestra repositories)
   ↓
6. Repository (query ao banco)
   ↓
7. Database (Neo4j/Redis)
   ↓
8. Response (formato padronizado)
```

---

## 📦 Estrutura de Pastas

### `/src/app` - Next.js App Router
```
app/
├── api/              # API Routes
│   ├── auth/         # Endpoints de autenticação
│   ├── users/        # Endpoints de usuários
│   ├── posts/        # Endpoints de posts
│   └── feed/         # Endpoint de feed
├── (auth)/           # Grupo de rotas de auth (sem layout)
│   ├── login/
│   └── register/
├── feed/             # Página do feed
├── profile/          # Página de perfil
└── layout.tsx        # Layout raiz
```

### `/src/lib` - Lógica da Aplicação
```
lib/
├── db/               # Configuração dos bancos
├── repositories/     # Acesso a dados
├── services/         # Lógica de negócio
├── controllers/      # Handlers HTTP
├── models/           # Tipos e interfaces
├── dtos/             # Data Transfer Objects
├── validators/       # Schemas Zod
├── middleware/       # Middlewares
├── socket/           # WebSocket
└── utils/            # Utilitários
```

### `/src/components` - UI
```
components/
├── ui/               # Componentes base (Button, Input, etc)
├── layout/           # Layout components (Navbar, Sidebar)
├── user/             # Componentes de usuário
├── post/             # Componentes de post
└── feed/             # Componentes do feed
```

---

## 🎨 Padrões de Código

### 1. Padrão de Response da API

**TODOS** os endpoints devem retornar neste formato:

#### Sucesso
```typescript
{
  data: T,           // dados retornados
  isSuccess: true
}
```

#### Erro
```typescript
{
  errors: string[],  // array de mensagens de erro
  isSuccess: false
}
```

### 2. Como Criar um Endpoint Completo

#### Passo 1: Criar o Model
```typescript
// src/lib/models/post.model.ts
export interface Post {
  id: string
  content: string
  imageUrl?: string
  createdAt: Date
  updatedAt: Date
}

export interface PostWithAuthor extends Post {
  author: {
    id: string
    username: string
    avatar: string
  }
  likesCount: number
  commentsCount: number
  hasLiked: boolean
}
```

#### Passo 2: Criar o DTO
```typescript
// src/lib/dtos/post.dto.ts
export interface CreatePostDTO {
  content: string
  imageUrl?: string
}

export interface UpdatePostDTO {
  content?: string
  imageUrl?: string
}

export interface PostResponseDTO {
  post: PostWithAuthor
}
```

#### Passo 3: Criar o Validator
```typescript
// src/lib/validators/post.validator.ts
import { z } from 'zod'

export const createPostSchema = z.object({
  content: z.string()
    .min(1, 'Conteúdo é obrigatório')
    .max(500, 'Conteúdo deve ter no máximo 500 caracteres'),
  imageUrl: z.string().url('URL inválida').optional()
})

export const updatePostSchema = z.object({
  content: z.string()
    .min(1, 'Conteúdo é obrigatório')
    .max(500, 'Conteúdo deve ter no máximo 500 caracteres')
    .optional(),
  imageUrl: z.string().url('URL inválida').optional()
})
```

#### Passo 4: Criar o Repository
```typescript
// src/lib/repositories/post.repository.ts
import { BaseRepository } from './base.repository'
import { CreatePostDTO, UpdatePostDTO } from '@/lib/dtos/post.dto'
import { Post } from '@/lib/models/post.model'

export class PostRepository extends BaseRepository {
  
  async create(userId: string, data: CreatePostDTO): Promise<Post> {
    const session = this.getSession()
    
    try {
      const result = await session.run(`
        MATCH (u:User {id: $userId})
        CREATE (p:Post {
          id: randomUUID(),
          content: $content,
          imageUrl: $imageUrl,
          createdAt: datetime(),
          updatedAt: datetime()
        })
        CREATE (u)-[:POSTED {timestamp: datetime()}]->(p)
        RETURN p
      `, {
        userId,
        content: data.content,
        imageUrl: data.imageUrl || null
      })
      
      const post = result.records[0].get('p').properties
      
      return {
        ...post,
        createdAt: new Date(post.createdAt),
        updatedAt: new Date(post.updatedAt)
      }
    } finally {
      await session.close()
    }
  }
  
  async findById(postId: string, currentUserId?: string): Promise<PostWithAuthor | null> {
    const session = this.getSession()
    
    try {
      const result = await session.run(`
        MATCH (p:Post {id: $postId})<-[:POSTED]-(author:User)
        OPTIONAL MATCH (p)<-[like:LIKES]-()
        OPTIONAL MATCH (p)<-[:ON_POST]-(comment:Comment)
        WITH p, author, 
             COUNT(DISTINCT like) as likesCount,
             COUNT(DISTINCT comment) as commentsCount
        ${currentUserId ? `
          OPTIONAL MATCH (currentUser:User {id: $currentUserId})-[userLike:LIKES]->(p)
          RETURN p, author, likesCount, commentsCount, 
                 CASE WHEN userLike IS NOT NULL THEN true ELSE false END as hasLiked
        ` : `
          RETURN p, author, likesCount, commentsCount, false as hasLiked
        `}
      `, {
        postId,
        currentUserId: currentUserId || null
      })
      
      if (result.records.length === 0) return null
      
      const record = result.records[0]
      const post = record.get('p').properties
      const author = record.get('author').properties
      
      return {
        ...post,
        createdAt: new Date(post.createdAt),
        updatedAt: new Date(post.updatedAt),
        author: {
          id: author.id,
          username: author.username,
          avatar: author.avatar
        },
        likesCount: record.get('likesCount').toNumber(),
        commentsCount: record.get('commentsCount').toNumber(),
        hasLiked: record.get('hasLiked')
      }
    } finally {
      await session.close()
    }
  }
  
  async update(postId: string, userId: string, data: UpdatePostDTO): Promise<Post | null> {
    const session = this.getSession()
    
    try {
      const result = await session.run(`
        MATCH (p:Post {id: $postId})<-[:POSTED]-(u:User {id: $userId})
        SET p.content = COALESCE($content, p.content),
            p.imageUrl = COALESCE($imageUrl, p.imageUrl),
            p.updatedAt = datetime()
        RETURN p
      `, {
        postId,
        userId,
        content: data.content || null,
        imageUrl: data.imageUrl || null
      })
      
      if (result.records.length === 0) return null
      
      const post = result.records[0].get('p').properties
      
      return {
        ...post,
        createdAt: new Date(post.createdAt),
        updatedAt: new Date(post.updatedAt)
      }
    } finally {
      await session.close()
    }
  }
  
  async delete(postId: string, userId: string): Promise<boolean> {
    const session = this.getSession()
    
    try {
      const result = await session.run(`
        MATCH (p:Post {id: $postId})<-[:POSTED]-(u:User {id: $userId})
        DETACH DELETE p
        RETURN COUNT(p) as deleted
      `, { postId, userId })
      
      return result.records[0].get('deleted').toNumber() > 0
    } finally {
      await session.close()
    }
  }
}
```

#### Passo 5: Criar o Service
```typescript
// src/lib/services/post.service.ts
import { PostRepository } from '@/lib/repositories/post.repository'
import { CacheService } from './cache.service'
import { NotificationService } from './notification.service'
import { CreatePostDTO, UpdatePostDTO } from '@/lib/dtos/post.dto'
import { PostWithAuthor } from '@/lib/models/post.model'

export class PostService {
  private postRepo = new PostRepository()
  
  async createPost(userId: string, data: CreatePostDTO): Promise<PostWithAuthor> {
    // 1. Cria o post
    const post = await this.postRepo.create(userId, data)
    
    // 2. Invalida cache dos seguidores
    await CacheService.invalidateUserFeedsCache(userId)
    
    // 3. Notifica seguidores (opcional)
    // await NotificationService.notifyNewPost(userId, post.id)
    
    // 4. Retorna post com dados do autor
    const fullPost = await this.postRepo.findById(post.id, userId)
    
    if (!fullPost) {
      throw new Error('Post criado mas não encontrado')
    }
    
    return fullPost
  }
  
  async getPost(postId: string, currentUserId?: string): Promise<PostWithAuthor | null> {
    // Tenta buscar no cache
    const cacheKey = `post:${postId}:user:${currentUserId || 'guest'}`
    const cached = await CacheService.get<PostWithAuthor>(cacheKey)
    
    if (cached) {
      return cached
    }
    
    // Busca no banco
    const post = await this.postRepo.findById(postId, currentUserId)
    
    if (post) {
      // Cacheia por 10min
      await CacheService.set(cacheKey, post, 600)
    }
    
    return post
  }
  
  async updatePost(
    postId: string, 
    userId: string, 
    data: UpdatePostDTO
  ): Promise<PostWithAuthor | null> {
    // 1. Atualiza no banco
    const updated = await this.postRepo.update(postId, userId, data)
    
    if (!updated) {
      return null
    }
    
    // 2. Invalida caches relacionados
    await CacheService.invalidatePostCache(postId)
    await CacheService.invalidateUserFeedsCache(userId)
    
    // 3. Retorna post atualizado
    return this.postRepo.findById(postId, userId)
  }
  
  async deletePost(postId: string, userId: string): Promise<boolean> {
    // 1. Deleta do banco
    const deleted = await this.postRepo.delete(postId, userId)
    
    if (!deleted) {
      return false
    }
    
    // 2. Limpa caches
    await CacheService.invalidatePostCache(postId)
    await CacheService.invalidateUserFeedsCache(userId)
    
    return true
  }
}
```

#### Passo 6: Criar o Controller
```typescript
// src/lib/controllers/post.controller.ts
import { NextRequest } from 'next/server'
import { PostService } from '@/lib/services/post.service'
import { createPostSchema, updatePostSchema } from '@/lib/validators/post.validator'
import { success, error } from '@/lib/utils/response.util'
import { handleError } from '@/lib/utils/error-handler.util'

const postService = new PostService()

export class PostController {
  
  static async createPost(req: NextRequest, userId: string) {
    try {
      // 1. Parse body
      const body = await req.json()
      
      // 2. Valida com Zod
      const validationResult = createPostSchema.safeParse(body)
      
      if (!validationResult.success) {
        return error(validationResult.error.errors.map(e => e.message))
      }
      
      // 3. Chama service
      const post = await postService.createPost(userId, validationResult.data)
      
      // 4. Retorna sucesso
      return success({ post })
      
    } catch (err) {
      return handleError(err)
    }
  }
  
  static async getPost(req: NextRequest, postId: string, currentUserId?: string) {
    try {
      const post = await postService.getPost(postId, currentUserId)
      
      if (!post) {
        return error(['Post não encontrado'])
      }
      
      return success({ post })
      
    } catch (err) {
      return handleError(err)
    }
  }
  
  static async updatePost(
    req: NextRequest, 
    postId: string, 
    userId: string
  ) {
    try {
      const body = await req.json()
      
      const validationResult = updatePostSchema.safeParse(body)
      
      if (!validationResult.success) {
        return error(validationResult.error.errors.map(e => e.message))
      }
      
      const post = await postService.updatePost(postId, userId, validationResult.data)
      
      if (!post) {
        return error(['Post não encontrado ou você não tem permissão'])
      }
      
      return success({ post })
      
    } catch (err) {
      return handleError(err)
    }
  }
  
  static async deletePost(
    req: NextRequest, 
    postId: string, 
    userId: string
  ) {
    try {
      const deleted = await postService.deletePost(postId, userId)
      
      if (!deleted) {
        return error(['Post não encontrado ou você não tem permissão'])
      }
      
      return success({ message: 'Post deletado com sucesso' })
      
    } catch (err) {
      return handleError(err)
    }
  }
}
```

#### Passo 7: Criar a API Route
```typescript
// src/app/api/posts/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { PostController } from '@/lib/controllers/post.controller'
import { authMiddleware } from '@/lib/middleware/auth.middleware'

export async function GET(req: NextRequest) {
  // Lista posts (opcional)
}

export async function POST(req: NextRequest) {
  // 1. Autentica
  const authResult = await authMiddleware(req)
  
  if (!authResult.isSuccess) {
    return NextResponse.json(authResult, { status: 401 })
  }
  
  // 2. Chama controller
  const result = await PostController.createPost(req, authResult.data.userId)
  
  // 3. Retorna response
  const status = result.isSuccess ? 201 : 400
  return NextResponse.json(result, { status })
}
```

```typescript
// src/app/api/posts/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { PostController } from '@/lib/controllers/post.controller'
import { authMiddleware } from '@/lib/middleware/auth.middleware'

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const authResult = await authMiddleware(req)
  const currentUserId = authResult.isSuccess ? authResult.data.userId : undefined
  
  const result = await PostController.getPost(req, params.id, currentUserId)
  
  const status = result.isSuccess ? 200 : 404
  return NextResponse.json(result, { status })
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const authResult = await authMiddleware(req)
  
  if (!authResult.isSuccess) {
    return NextResponse.json(authResult, { status: 401 })
  }
  
  const result = await PostController.updatePost(req, params.id, authResult.data.userId)
  
  const status = result.isSuccess ? 200 : 400
  return NextResponse.json(result, { status })
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const authResult = await authMiddleware(req)
  
  if (!authResult.isSuccess) {
    return NextResponse.json(authResult, { status: 401 })
  }
  
  const result = await PostController.deletePost(req, params.id, authResult.data.userId)
  
  const status = result.isSuccess ? 200 : 400
  return NextResponse.json(result, { status })
}
```

---

## 🔧 Utilities Importantes

### 1. Response Utility
```typescript
// src/lib/utils/response.util.ts
import { ApiResponse, ApiError } from '@/lib/models/response.model'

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
```

### 2. Error Handler
```typescript
// src/lib/utils/error-handler.util.ts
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
```

---

## 🧪 Como Testar

### 1. Testar Conexões
```bash
# Criar arquivo de teste
touch src/lib/db/__tests__/connection.test.ts

# Rodar teste
npx tsx src/lib/db/__tests__/connection.test.ts
```

### 2. Testar Queries Neo4j
Use o Neo4j Browser (http://localhost:7474) para testar queries antes de implementar.

### 3. Testar API Endpoints
```bash
# Com cURL
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"test","email":"test@test.com","password":"123456"}'

# Com Postman/Insomnia (recomendado)
```

---

## 🚀 Workflow de Desenvolvimento

### 1. Antes de Começar uma Task
```bash
# Atualiza o branch
git pull origin main

# Cria branch para a feature
git checkout -b feature/nome-da-feature

# Marca task como "em progresso" no implementacoes.md
```

### 2. Durante o Desenvolvimento
- Siga o padrão de código estabelecido
- Comente código complexo
- Use TypeScript strict mode
- Sempre valide inputs com Zod
- Sempre trate erros com try/catch
- Feche sessões do Neo4j
- Defina TTL no Redis

### 3. Ao Finalizar a Task
```bash
# Testa localmente
npm run dev

# Commita com mensagem descritiva
git add .
git commit -m "✨ Add: Sistema de posts

- Criado PostRepository
- Implementado PostService com cache
- Adicionado endpoints CRUD de posts
- Criado componente PostCard

Files:
- src/lib/repositories/post.repository.ts
- src/lib/services/post.service.ts
- src/app/api/posts/route.ts
- components/post/PostCard.tsx"

# Atualiza implementacoes.md
# Atualiza changelog.md

# Push para o repositório
git push origin feature/nome-da-feature

# Cria Pull Request (se estiver usando)
```

---

## 📝 Convenções de Nomenclatura

### Arquivos
- **Kebab-case:** `user.repository.ts`, `post.service.ts`
- **PascalCase para classes:** `UserRepository`, `PostService`

### Variáveis e Funções
- **camelCase:** `userId`, `createPost`, `getFeed`

### Interfaces e Types
- **PascalCase:** `User`, `Post`, `ApiResponse<T>`

### Componentes React
- **PascalCase:** `PostCard`, `FeedList`, `UserProfile`

### Constantes
- **UPPER_SNAKE_CASE:** `MAX_POSTS_PER_PAGE`, `DEFAULT_TTL`

---

## 🐛 Troubleshooting Comum

### Neo4j não conecta
```bash
# Verifica se está rodando
docker ps

# Checa logs
docker logs neo4j

# Testa conexão
cypher-shell -u neo4j -p your_password
```

### Redis não conecta
```bash
# Verifica se está rodando
docker ps

# Testa conexão
redis-cli ping
# Deve retornar: PONG
```

### Erro de CORS
```typescript
// next.config.js
module.exports = {
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          { key: 'Access-Control-Allow-Origin', value: '*' },
          { key: 'Access-Control-Allow-Methods', value: 'GET,POST,PUT,DELETE,OPTIONS' },
        ],
      },
    ]
  },
}
```

### Sessão Neo4j não fecha
```typescript
// SEMPRE use try/finally
const session = getSession()
try {
  // ... queries
} finally {
  await session.close()  // CRÍTICO!
}
```

---

## 📞 Comunicação do Time

### Daily Stand-up (Sugerido)
- O que fiz ontem?
- O que vou fazer hoje?
- Algum bloqueio?

### Code Review
- Revise PRs dos colegas
- Seja construtivo nos comentários
- Teste localmente antes de aprovar

### Dúvidas
- Consulte este documento primeiro
- Procure no `passo-a-passo.md`
- Pergunte no grupo

---

## 🎯 Checklist Antes de Commitar

- [ ] Código segue os padrões estabelecidos
- [ ] Todas as validações com Zod estão presentes
- [ ] Erros estão sendo tratados corretamente
- [ ] Sessões Neo4j estão sendo fechadas
- [ ] TTL está definido no Redis quando necessário
- [ ] Responses seguem o padrão (data/errors + isSuccess)
- [ ] Código está comentado onde necessário
- [ ] Testei localmente e funciona
- [ ] Atualizei `implementacoes.md`
- [ ] Atualizei `changelog.md` (se relevante)

---

## 📚 Recursos Adicionais

### Documentação
- [Neo4j Cypher Manual](https://neo4j.com/docs/cypher-manual/)
- [Redis Commands](https://redis.io/commands/)
- [Next.js Docs](https://nextjs.org/docs)
- [Socket.io Docs](https://socket.io/docs/)
- [Zod Documentation](https://zod.dev/)

### Tutoriais
- [Neo4j GraphAcademy](https://graphacademy.neo4j.com/)
- [Redis University](https://university.redis.com/)

### Ferramentas
- [Neo4j Browser](http://localhost:7474)
- [Redis Insight](https://redis.com/redis-enterprise/redis-insight/)
- [Postman/Insomnia](https://www.postman.com/) para testar APIs

---

## 🎉 Boa Sorte!

Qualquer dúvida, consulte este documento ou pergunte no grupo do projeto.

**Lembre-se:** Qualidade > Quantidade. É melhor fazer menos features bem feitas do que muitas mal feitas.

---

**Última atualização:** 2025-11-25  
**Mantido por:** Todo o time