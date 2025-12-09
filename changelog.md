# Changelog - SocialGraph

Todas as mudanças notáveis neste projeto serão documentadas neste arquivo.

O formato é baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.0.0/),
e este projeto adere ao [Semantic Versioning](https://semver.org/lang/pt-BR/).

---

## [Unreleased]

### 📝 Planejado
- Algoritmos de grafo avançados
- Testes automatizados

---

## [0.7.0] - 2025-01-XX

### ✨ Adicionado
- **Sistema de Recomendação**
  - `RecommendationService` com algoritmo de amigos em comum
  - Endpoint `/api/users/recommendations` para buscar recomendações
  - Cache de recomendações (10 minutos)
  - Fallback para usuários aleatórios quando não há amigos em comum
  - Invalidação automática do cache ao seguir/deixar de seguir

- **Rate Limiting**
  - Middleware `rateLimitMiddleware` com suporte a Redis
  - Limites configuráveis por ação:
    - Posts: 10 por hora
    - Likes: 30 por minuto
    - Follows: 50 por hora
    - Comments: 20 por 5 minutos
    - Search: 30 por minuto
  - Método `getTTL` no `CacheService` para rate limiting
  - Respostas HTTP 429 quando limite é excedido

### 🔧 Modificado
- **Busca de Usuários**
  - Agora filtra o próprio usuário dos resultados
  - Usuários autenticados não veem a si mesmos na busca

- **Upload de Imagens**
  - Corrigido handler do Ant Design Upload
  - Melhor tratamento de erros durante upload

- **UserService**
  - Invalida cache de recomendações ao seguir/deixar de seguir

### 🐛 Corrigido
- Upload de imagens não funcionava corretamente com Ant Design Upload
- Busca de usuários mostrava o próprio usuário nos resultados

### 📚 Documentação
- Atualizado `implementacoes.md` com novas features

---

## [0.6.0] - 2025-11-25

### ✨ Adicionado
- **Upload de Imagens com Cloudinary**
  - API route `/api/upload/image` para upload de imagens
  - Validação de tipo de arquivo (JPG, PNG, WebP)
  - Validação de tamanho (máximo 5MB)
  - Upload automático para Cloudinary
  - Transformações automáticas (redimensionamento, otimização)
  - Documentação em `CLOUDINARY_SETUP.md`
  
- **Atualização do CreatePostForm**
  - Substituído input de URL por upload de arquivo
  - Preview da imagem antes de postar
  - Loading state durante upload
  - Remoção de imagem antes de postar
  
- **Página de Busca de Usuários**
  - Página `/search` com input de busca
  - Hook `useSearch` com debounce (500ms)
  - Componente `UserCard` para exibir resultados
  - Botão seguir/seguindo integrado
  - Loading e empty states
  - Links para perfis dos usuários

### 🔧 Modificado
- `CreatePostForm`: Agora usa upload de arquivo ao invés de URL
- `docker-compose.yml`: Adicionadas variáveis de ambiente do Cloudinary
- `useSearch`: Implementado debounce para otimizar buscas

### 📚 Documentação
- Criado `CLOUDINARY_SETUP.md` com instruções de configuração
- Atualizado `implementacoes.md` com upload e busca
- Atualizado `PROXIMOS-PASSOS.md` marcando tarefas como concluídas
- Progresso atual: ~97% (175/180 tarefas)

---

## [0.5.0] - 2025-11-25

### ✨ Adicionado
- **Páginas de Perfil completas**
  - Rota API `/api/users/username/[username]` para buscar por username
  - Hook `useUserProfile` para gerenciar perfil
    - Buscar perfil por username
    - Verificar se está seguindo
    - Ações: seguir/unfollow
    - Loading states e tratamento de erros
  
- **Componentes de Perfil**
  - `ProfileHeader` - Header completo com avatar, username, bio, estatísticas e botão de ação
  - `FollowButton` - Botão para seguir/deixar de seguir com estados visuais
  - Página `/profile/[username]` com tabs (Posts, Seguidores, Seguindo)
  
- **Features**
  - Ver próprio perfil e posts
  - Ver perfis de outros usuários
  - Seguir/deixar de seguir usuários
  - Estatísticas atualizadas (seguidores, seguindo, posts)
  - Lista de posts do usuário
  - Tabs preparadas para futuras expansões (seguidores/seguindo)

### 🔧 Modificado
- `PostCard`: Corrigido contador de comentários para atualizar quando comentário é criado

### 📚 Documentação
- Atualizado `implementacoes.md` com páginas de perfil
- Atualizado `PROXIMOS-PASSOS.md` marcando perfis como concluído
- Progresso atual: ~92% (165/180 tarefas)

---

## [0.4.0] - 2025-11-25

### ✨ Adicionado
- **Sistema de Comentários (UI) completo**
  - Hook `useComments` para gerenciar comentários
    - Buscar comentários de um post
    - Criar novos comentários
    - Loading states e tratamento de erros
  
- **Componentes de Comentários**
  - `CommentList` - Lista de comentários com avatar, username e data formatada
  - `CommentForm` - Formulário para criar comentários com validação
  - Integração no `PostCard` com Modal do Ant Design
  
- **Features**
  - Modal de comentários ao clicar no botão de comentários
  - Lista de comentários ordenada por data
  - Formulário integrado no modal
  - Atualização automática do contador de comentários
  - Links para perfis dos autores dos comentários

### 🔧 Modificado
- `PostCard`: Adicionado modal de comentários com lista e formulário integrados

### 📚 Documentação
- Atualizado `implementacoes.md` com sistema de comentários
- Atualizado `PROXIMOS-PASSOS.md` marcando comentários como concluído
- Progresso atual: ~86% (155/180 tarefas)

---

## [0.3.0] - 2025-11-25

### ✨ Adicionado
- **Frontend básico completo**
  - Ant Design instalado e configurado
  - Provider com locale pt-BR e componente App
  - Hooks customizados:
    - `useAuth` (login, register, logout, user state)
    - `useFeed` (posts, loading, infinite scroll, refresh)
    - `useSocket` (conexão WebSocket com autenticação JWT)
    - `useNotifications` (notificações real-time)
  
- **Componentes principais**
  - `Navbar` (navegação, notificações, menu do usuário)
  - `MainLayout` (layout principal com Navbar)
  - `PostCard` (exibição de posts, likes, contadores)
  - `CreatePostForm` (criar posts com texto e imagem URL)
  
- **Páginas**
  - `/login` (página de login com validação)
  - `/register` (página de registro com validação)
  - `/feed` (feed principal com infinite scroll)
  - `/` (redireciona para feed ou login)
  
- **Features do Feed**
  - Feed global quando usuário não segue ninguém
  - Feed personalizado quando segue usuários
  - Infinite scroll automático
  - Loading states
  - Empty states

### 🔧 Modificado
- **FeedService**: Agora mostra feed global quando usuário não segue ninguém
- **Repositories**: Correção de tipos Neo4j (LIMIT/SKIP agora usam `neo4j.int()`)
- **useFeed**: Melhor tratamento de erros 401 e loading states

### 🐛 Corrigido
- Erro Neo4j: `LIMIT: Invalid input. '1000.0' is not a valid value` - convertido para inteiro
- Erro 401 no feed quando token não estava disponível - adicionado tratamento
- Warning Ant Design sobre contexto - adicionado componente App

### 📚 Documentação
- Atualizado `implementacoes.md` com progresso do frontend
- Progresso atual: ~83% (150/180 tarefas)

---

## [0.2.0] - 2025-11-25

### ✨ Adicionado
- **Setup completo do projeto**
  - Projeto Next.js 14 configurado
  - Docker Compose com Neo4j, Redis e Next.js
  - TypeScript strict mode
  - Estrutura de pastas completa
  
- **Configuração dos bancos de dados**
  - Conexão Neo4j (`src/lib/db/neo4j.ts`)
  - Conexão Redis (`src/lib/db/redis.ts`)
  - Script de inicialização do Neo4j (constraints e índices)
  - Script de teste de conexões
  
- **Camada de dados completa**
  - Models: User, Post, Comment, Response
  - DTOs: Auth, User, Post
  - Validators Zod: Auth, User, Post
  
- **Utilities**
  - Response utility (`success`, `error`)
  - Error handler (`AppError`, `handleError`)
  - JWT utility (`generateToken`, `verifyToken`, `decodeToken`)
  
- **Repositories**
  - `BaseRepository` com métodos comuns
  - `UserRepository` (CRUD completo + busca)
  - `PostRepository` (CRUD + likes + comentários)
  - `RelationshipRepository` (follow/unfollow + contagens)
  
- **Services**
  - `AuthService` (registro, login, validação de token)
  - `UserService` (perfil, busca, relacionamentos)
  - `PostService` (CRUD posts, likes, comentários)
  - `FeedService` (feed com cache e paginação)
  - `CacheService` (gerenciamento de cache Redis)
  - `NotificationService` (notificações real-time)
  
- **Controllers**
  - `AuthController` (register, login, me)
  - `UserController` (perfil, busca, relacionamentos)
  - `PostController` (CRUD, likes, comentários)
  - `FeedController` (feed paginado)
  
- **API Routes**
  - Autenticação: `/api/auth/register`, `/api/auth/login`, `/api/auth/me`
  - Usuários: `/api/users/[id]`, `/api/users/[id]/follow`, `/api/users/search`, etc.
  - Posts: `/api/posts`, `/api/posts/[id]`, `/api/posts/[id]/like`, `/api/posts/[id]/comments`
  - Feed: `/api/feed`
  
- **WebSocket**
  - Servidor Socket.io configurado
  - Autenticação via JWT
  - Integração Redis Pub/Sub
  - Notificações em tempo real (likes, comentários, follows, novos posts)
  - Tracking de usuários online
  - Documentação completa em `websocket-events.md`
  
- **Documentação**
  - Swagger/OpenAPI em `/api-docs`
  - Documentação de testes em `TESTES.md`
  - Documentação WebSocket em `websocket-events.md`
  - README.md atualizado

### 🔧 Modificado
- Estrutura do projeto seguindo padrão MVC + Repository
- Padrão de resposta da API padronizado em todos os endpoints

### 📚 Documentação
- Guia completo de testes (`TESTES.md`)
- Documentação de eventos WebSocket
- Swagger/OpenAPI interativo
- README.md com instruções de uso

---

## [0.1.0] - 2025-11-25

### 🎉 Criado
- Estrutura de documentação do projeto
- `passo-a-passo.md` - Guia completo de implementação
- `implementacoes.md` - Checklist de tarefas
- `changelog.md` - Este arquivo
- `guia-como-trabalhar.md` - Manual para colaboradores

### 📋 Definido
- Stack tecnológica (Next.js + Neo4j + Redis + Socket.io)
- Arquitetura (MVC + Repository Pattern)
- Padrão de resposta da API
- Estrutura de pastas do projeto
- Modelo de dados (Neo4j schema)

---

## Template para Próximas Versões

```markdown
## [X.Y.Z] - YYYY-MM-DD

### ✨ Adicionado (Added)
- Nova funcionalidade X
- Novo componente Y
- Nova rota Z

### 🔧 Modificado (Changed)
- Alteração no comportamento de X
- Refatoração do componente Y
- Atualização da dependência Z

### 🐛 Corrigido (Fixed)
- Correção do bug X
- Fix no comportamento de Y
- Correção de performance em Z

### 🗑️ Removido (Removed)
- Remoção da feature X
- Remoção do código deprecated Y

### ⚡ Performance
- Otimização de query X
- Melhoria de cache em Y
- Redução de bundle size

### 🔒 Segurança (Security)
- Fix de vulnerabilidade X
- Atualização de segurança Y

### 📚 Documentação
- Atualização do README
- Novos exemplos de uso
- Documentação da API
```

---

## Exemplos de Entradas

### Exemplo 1: Feature de Posts
```markdown
## [0.2.0] - 2025-11-26

### ✨ Adicionado
- Sistema completo de posts
  - Criar posts com texto e imagem
  - Editar posts (apenas autor)
  - Deletar posts (apenas autor)
  - Listar posts do usuário
- Repository: `PostRepository`
  - `create()`, `findById()`, `update()`, `delete()`
- Service: `PostService`
  - Validação de permissões
  - Invalidação de cache
- API Endpoints:
  - `POST /api/posts`
  - `GET /api/posts/[id]`
  - `PUT /api/posts/[id]`
  - `DELETE /api/posts/[id]`
- Componente: `CreatePostForm`
- Componente: `PostCard`

### 🔧 Modificado
- Atualizado `user.model.ts` para incluir `postsCount`
- Refatorado `response.util.ts` para melhor type safety

### 🐛 Corrigido
- Fix na query Neo4j de posts com stats incorretos
- Correção no cache invalidation do feed

### 📚 Documentação
- Adicionado exemplos de queries Cypher para posts
- Documentação da API de posts
```

### Exemplo 2: Sistema de Cache
```markdown
## [0.3.0] - 2025-11-27

### ✨ Adicionado
- Service completo de cache (`CacheService`)
  - `get()`, `set()`, `del()`, `invalidatePattern()`
- Sistema de estatísticas em tempo real no Redis
  - Contadores de likes, comments, views
  - Contadores de followers, following
- Cache inteligente de feeds
  - TTL de 5 minutos
  - Invalidação automática em ações (post, like, follow)
  - Métricas de hit/miss rate

### ⚡ Performance
- Redução de 80% nas queries ao Neo4j para feeds
- Cache de perfis de usuário (TTL: 10min)
- Prefetch da próxima página do feed

### 📚 Documentação
- Guia de estratégias de cache
- Documentação dos padrões de keys do Redis
```

### Exemplo 3: WebSocket
```markdown
## [0.4.0] - 2025-11-28

### ✨ Adicionado
- Servidor WebSocket completo (`socket-server.ts`)
- Integração Redis Pub/Sub
- Notificações em tempo real
  - Novos likes
  - Novos comentários
  - Novos seguidores
- Tracking de usuários online
- Service: `NotificationService`
  - `notifyLike()`, `notifyComment()`, `notifyFollow()`
- Hook: `useSocket()`
- Hook: `useNotifications()`
- Componente: `NotificationDropdown`

### 🔧 Modificado
- Refatorado sistema de eventos para usar Pub/Sub
- Melhorado gerenciamento de sessões com Redis

### 📚 Documentação
- Guia de eventos WebSocket
- Exemplos de integração no frontend
```

---

## Nomenclatura de Versões

### Versionamento Semântico (SemVer)
- **MAJOR.MINOR.PATCH** (ex: 1.2.3)
- **MAJOR:** Mudanças incompatíveis com versões anteriores
- **MINOR:** Novas funcionalidades compatíveis
- **PATCH:** Correções de bugs

### Para este projeto (acadêmico)
- **0.x.x:** Versões de desenvolvimento
- **1.0.0:** Versão final apresentada (09/12)

---

## Como Contribuir com o Changelog

### Ao fazer commit:
1. Descreva claramente o que foi feito
2. Use categorias apropriadas (Adicionado, Modificado, Corrigido, etc.)
3. Seja específico mas conciso
4. Mencione arquivos/módulos afetados

### Exemplo de bom commit:
```
✨ Add: Sistema de likes em posts

- Criado relacionamento LIKES no Neo4j
- Implementado LikeRepository com like() e unlike()
- Adicionado endpoint POST /api/posts/[id]/like
- Criado componente LikeButton com animação
- Integrado notificação real-time via WebSocket

Files:
- src/lib/repositories/relationship.repository.ts
- src/lib/services/post.service.ts
- src/app/api/posts/[id]/like/route.ts
- components/post/LikeButton.tsx
```

### Categorias de Commits
- ✨ `Add:` Nova funcionalidade
- 🔧 `Change:` Modificação de funcionalidade existente
- 🐛 `Fix:` Correção de bug
- ⚡ `Perf:` Melhoria de performance
- 📚 `Docs:` Atualização de documentação
- 🎨 `Style:` Mudanças de estilo/formatação
- ♻️ `Refactor:` Refatoração de código
- 🧪 `Test:` Adição ou correção de testes
- 🔒 `Security:` Correção de segurança

---

## Próximos Marcos (Milestones)

### Milestone 1: Core Backend (26-27/11)
- [ ] Autenticação completa
- [ ] CRUD de usuários
- [ ] CRUD de posts
- [ ] Sistema de relacionamentos (follow, like)

### Milestone 2: Real-time & Cache (28-29/11)
- [ ] WebSocket funcionando
- [ ] Sistema de cache com Redis
- [ ] Notificações em tempo real
- [ ] Feed otimizado

### Milestone 3: Frontend (30/11-01/12)
- [ ] Todas as páginas implementadas
- [ ] Componentes completos
- [ ] Infinite scroll
- [ ] Interface responsiva

### Milestone 4: Features Avançadas (02-05/12)
- [ ] Sistema de recomendação
- [ ] Algoritmos de grafo
- [ ] Rate limiting
- [ ] Métricas e analytics

### Milestone 5: Finalização (06-08/12)
- [ ] Testes completos
- [ ] Otimizações finais
- [ ] Documentação completa
- [ ] Preparação da apresentação

### Milestone 6: Apresentação (09/12)
- [ ] Demo funcionando perfeitamente
- [ ] Slides preparados
- [ ] Métricas documentadas
- [ ] Q&A preparado

---

## Notas de Desenvolvimento

### Convenções do Projeto
- Usar TypeScript strict mode
- Seguir padrão de resposta API definido
- Todos os métodos de service devem retornar `ApiResponse<T>`
- Usar async/await (evitar callbacks)
- Sempre fechar sessões do Neo4j
- Sempre definir TTL no Redis
- Comentar queries Cypher complexas

### Boas Práticas
- Validar input com Zod antes de processar
- Sempre tratar erros com try/catch
- Logar operações importantes
- Usar transações quando necessário
- Invalidar cache após mutações
- Testar queries Neo4j no console antes de implementar

---

## Manutenção deste Arquivo

**Responsável:** Todos os membros do time  
**Atualização:** A cada feature/fix significativo  
**Review:** Antes de cada apresentação/milestone

**Última atualização:** 2025-11-25