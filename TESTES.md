# Guia de Testes da API

## Pré-requisitos

- Projeto rodando (`docker compose up -d`)
- Banco inicializado (`npm run init-db`)
- Ferramenta para fazer requisições HTTP (curl, Postman, Insomnia, etc.)

---

## 1. Autenticação

### 1.1 Registrar Usuário

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "123456"
  }'
```

**Resposta esperada (201):**
```json
{
  "data": {
    "user": {
      "id": "user_...",
      "username": "testuser",
      "email": "test@example.com",
      "stats": {
        "followersCount": 0,
        "followingCount": 0,
        "postsCount": 0
      }
    },
    "token": "eyJhbGc..."
  },
  "isSuccess": true
}
```

**Salve o token retornado para usar nos próximos testes!**

---

### 1.2 Login

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "123456"
  }'
```

**Resposta esperada (200):**
```json
{
  "data": {
    "user": { ... },
    "token": "eyJhbGc..."
  },
  "isSuccess": true
}
```

---

### 1.3 Buscar Usuário Atual (Me)

```bash
curl -X GET http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

**Resposta esperada (200):**
```json
{
  "data": {
    "user": { ... }
  },
  "isSuccess": true
}
```

---

## 2. Usuários

### 2.1 Buscar Usuário por ID

```bash
curl -X GET http://localhost:3000/api/users/USER_ID \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

---

### 2.2 Atualizar Perfil

```bash
curl -X PUT http://localhost:3000/api/users/USER_ID \
  -H "Authorization: Bearer SEU_TOKEN_AQUI" \
  -H "Content-Type: application/json" \
  -d '{
    "bio": "Minha bio aqui",
    "avatar": "https://example.com/avatar.jpg"
  }'
```

---

### 2.3 Buscar Usuários

```bash
curl -X GET "http://localhost:3000/api/users/search?q=test" \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

---

### 2.4 Seguir Usuário

```bash
curl -X POST http://localhost:3000/api/users/USER_ID/follow \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

---

### 2.5 Deixar de Seguir

```bash
curl -X DELETE http://localhost:3000/api/users/USER_ID/follow \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

---

### 2.6 Listar Seguidores

```bash
curl -X GET http://localhost:3000/api/users/USER_ID/followers \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

---

### 2.7 Listar Seguindo

```bash
curl -X GET http://localhost:3000/api/users/USER_ID/following \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

---

## 3. Posts

### 3.1 Criar Post

```bash
curl -X POST http://localhost:3000/api/posts \
  -H "Authorization: Bearer SEU_TOKEN_AQUI" \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Meu primeiro post!",
    "imageUrl": "https://example.com/image.jpg"
  }'
```

**Resposta esperada (201):**
```json
{
  "data": {
    "post": {
      "id": "post_...",
      "content": "Meu primeiro post!",
      "author": { ... },
      "likesCount": 0,
      "commentsCount": 0,
      "hasLiked": false
    }
  },
  "isSuccess": true
}
```

---

### 3.2 Buscar Post por ID

```bash
curl -X GET http://localhost:3000/api/posts/POST_ID \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

---

### 3.3 Atualizar Post

```bash
curl -X PUT http://localhost:3000/api/posts/POST_ID \
  -H "Authorization: Bearer SEU_TOKEN_AQUI" \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Post atualizado!"
  }'
```

---

### 3.4 Deletar Post

```bash
curl -X DELETE http://localhost:3000/api/posts/POST_ID \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

---

### 3.5 Curtir Post

```bash
curl -X POST http://localhost:3000/api/posts/POST_ID/like \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

---

### 3.6 Descurtir Post

```bash
curl -X DELETE http://localhost:3000/api/posts/POST_ID/like \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

---

### 3.7 Listar Comentários

```bash
curl -X GET http://localhost:3000/api/posts/POST_ID/comments \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

---

### 3.8 Comentar em Post

```bash
curl -X POST http://localhost:3000/api/posts/POST_ID/comments \
  -H "Authorization: Bearer SEU_TOKEN_AQUI" \
  -H "Content-Type: application/json" \
  -d '{
    "text": "Ótimo post!"
  }'
```

---

### 3.9 Listar Posts de um Usuário

```bash
curl -X GET "http://localhost:3000/api/posts/user/USER_ID?limit=20" \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

---

## 4. Feed

### 4.1 Buscar Feed

```bash
curl -X GET "http://localhost:3000/api/feed?page=1&limit=20" \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

**Resposta esperada (200):**
```json
{
  "data": {
    "posts": [ ... ],
    "page": 1,
    "limit": 20,
    "hasMore": true
  },
  "isSuccess": true
}
```

---

## 5. Fluxo Completo de Teste

### Passo 1: Criar dois usuários
```bash
# Usuário 1
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"user1","email":"user1@test.com","password":"123456"}'

# Usuário 2
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"user2","email":"user2@test.com","password":"123456"}'
```

### Passo 2: User1 segue User2
```bash
curl -X POST http://localhost:3000/api/users/USER2_ID/follow \
  -H "Authorization: Bearer USER1_TOKEN"
```

### Passo 3: User2 cria um post
```bash
curl -X POST http://localhost:3000/api/posts \
  -H "Authorization: Bearer USER2_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"content":"Olá mundo!"}'
```

### Passo 4: User1 vê o feed (deve aparecer o post do User2)
```bash
curl -X GET "http://localhost:3000/api/feed" \
  -H "Authorization: Bearer USER1_TOKEN"
```

### Passo 5: User1 curte o post
```bash
curl -X POST http://localhost:3000/api/posts/POST_ID/like \
  -H "Authorization: Bearer USER1_TOKEN"
```

### Passo 6: User1 comenta no post
```bash
curl -X POST http://localhost:3000/api/posts/POST_ID/comments \
  -H "Authorization: Bearer USER1_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"text":"Muito legal!"}'
```

---

## 6. Testando WebSocket

### 6.1 Conectar ao WebSocket

```javascript
import { io } from 'socket.io-client'

const socket = io('http://localhost:3000', {
  auth: {
    token: 'SEU_TOKEN_AQUI'
  },
  path: '/api/socket'
})

socket.on('connect', () => {
  console.log('Conectado!')
})

socket.on('notification', (notification) => {
  console.log('Nova notificação:', notification)
})
```

### 6.2 Testar Notificações

1. Conecte dois clientes WebSocket (User1 e User2)
2. User1 segue User2
3. User2 cria um post
4. User1 deve receber notificação `new_post`
5. User1 curte o post
6. User2 deve receber notificação `like`
7. User1 comenta no post
8. User2 deve receber notificação `comment`

---

## 7. Verificar no Neo4j Browser

Acesse: http://localhost:7474

**Queries úteis:**

```cypher
// Ver todos os usuários
MATCH (u:User) RETURN u LIMIT 10

// Ver todos os posts
MATCH (p:Post) RETURN p LIMIT 10

// Ver relacionamentos FOLLOWS
MATCH (u1:User)-[r:FOLLOWS]->(u2:User) RETURN u1, r, u2

// Ver posts com autor
MATCH (u:User)-[:POSTED]->(p:Post) RETURN u, p LIMIT 10

// Ver likes
MATCH (u:User)-[:LIKES]->(p:Post) RETURN u, p LIMIT 10
```

---

## 8. Verificar no Redis

```bash
# Conectar ao Redis
docker exec -it socialgraph-redis redis-cli

# Ver todas as chaves
KEYS *

# Ver chaves de cache
KEYS feed:*
KEYS post:*

# Ver usuários online
SMEMBERS online:users
```

---

## Notas

- Substitua `SEU_TOKEN_AQUI`, `USER_ID`, `POST_ID` pelos valores reais
- Todos os endpoints que requerem autenticação precisam do header `Authorization: Bearer TOKEN`
- O token expira em 7 dias
- Use o Swagger em http://localhost:3000/api-docs para ver a documentação interativa

