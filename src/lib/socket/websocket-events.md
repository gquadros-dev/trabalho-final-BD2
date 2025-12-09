# Documentação de Eventos WebSocket

## Conexão

### Endpoint
```
ws://localhost:3000/api/socket
```

### Autenticação
O token JWT deve ser enviado no handshake:
```javascript
const socket = io('http://localhost:3000', {
  auth: {
    token: 'seu-jwt-token-aqui'
  }
})
```

Ou via header:
```javascript
const socket = io('http://localhost:3000', {
  extraHeaders: {
    Authorization: 'Bearer seu-jwt-token-aqui'
  }
})
```

---

## Eventos do Cliente → Servidor

### `authenticate`
Confirma autenticação (opcional, já autenticado no handshake)

**Payload:**
```json
{}
```

**Resposta:** `authenticated` com `{ userId: string }`

---

### `join_room`
Entra em uma sala específica

**Payload:**
```json
{
  "room": "nome-da-sala"
}
```

**Exemplo:**
```javascript
socket.emit('join_room', 'post:123')
```

---

### `leave_room`
Sai de uma sala específica

**Payload:**
```json
{
  "room": "nome-da-sala"
}
```

---

## Eventos do Servidor → Cliente

### `authenticated`
Confirmação de autenticação bem-sucedida

**Payload:**
```json
{
  "userId": "user_123"
}
```

---

### `notification`
Notificação para o usuário

**Tipos de Notificação:**

#### 1. Like (Curtida)
```json
{
  "type": "like",
  "postId": "post_123",
  "userId": "user_456",
  "timestamp": "2025-11-25T20:00:00.000Z",
  "message": "curtiu seu post"
}
```

#### 2. Comment (Comentário)
```json
{
  "type": "comment",
  "postId": "post_123",
  "userId": "user_456",
  "commentText": "Ótimo post!",
  "timestamp": "2025-11-25T20:00:00.000Z",
  "message": "comentou no seu post"
}
```

#### 3. Follow (Novo Seguidor)
```json
{
  "type": "follow",
  "followerId": "user_456",
  "timestamp": "2025-11-25T20:00:00.000Z",
  "message": "começou a te seguir"
}
```

#### 4. New Post (Novo Post)
```json
{
  "type": "new_post",
  "userId": "user_456",
  "postId": "post_123",
  "timestamp": "2025-11-25T20:00:00.000Z",
  "message": "criou um novo post"
}
```

---

### `system_event`
Evento global do sistema

**Payload:**
```json
{
  "type": "event_type",
  "data": {}
}
```

---

## Exemplo de Uso no Cliente

```javascript
import { io } from 'socket.io-client'

const socket = io('http://localhost:3000', {
  auth: {
    token: localStorage.getItem('token')
  },
  path: '/api/socket'
})

// Escuta notificações
socket.on('notification', (notification) => {
  console.log('Nova notificação:', notification)
  
  switch (notification.type) {
    case 'like':
      // Mostra notificação de like
      break
    case 'comment':
      // Mostra notificação de comentário
      break
    case 'follow':
      // Mostra notificação de novo seguidor
      break
    case 'new_post':
      // Atualiza feed
      break
  }
})

// Escuta eventos do sistema
socket.on('system_event', (event) => {
  console.log('Evento do sistema:', event)
})

// Confirma autenticação
socket.on('authenticated', (data) => {
  console.log('Autenticado:', data.userId)
})

// Entra em uma sala
socket.emit('join_room', 'post:123')
```

---

## Salas (Rooms)

O servidor automaticamente adiciona cada usuário à sala `user:{userId}` para receber notificações.

Você pode criar salas customizadas para eventos específicos, como:
- `post:{postId}` - Para eventos de um post específico
- `user:{userId}` - Para notificações de um usuário (já automático)

---

## Status de Conexão

O servidor mantém uma lista de usuários online no Redis:
- Chave: `online:users` (Set)
- Adiciona quando conecta
- Remove quando desconecta

---

## Notas Importantes

1. **Autenticação obrigatória**: Sem token válido, a conexão é rejeitada
2. **Notificações automáticas**: Usuários são automaticamente adicionados à sua sala de notificações
3. **Redis Pub/Sub**: Notificações são publicadas no Redis para suportar múltiplos servidores
4. **Reconexão automática**: O cliente Socket.io reconecta automaticamente em caso de desconexão

