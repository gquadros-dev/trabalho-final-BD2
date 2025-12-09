# Próximos Passos - SocialGraph

## 🎯 Objetivo da Próxima Semana

Completar as funcionalidades essenciais do frontend e melhorar a experiência do usuário.

---

## 📋 Prioridades (Ordem de Implementação)

### 1. **Páginas de Perfil** (Prioridade ALTA) ✅ CONCLUÍDO
**Objetivo:** Permitir que usuários vejam seus próprios perfis e perfis de outros usuários.

#### Tarefas:
- [x] ✅ Criar página `/profile/[username]/page.tsx`
  - [x] ✅ Header do perfil (avatar, username, bio, stats)
  - [x] ✅ Botão seguir/deixar de seguir (se não for próprio perfil)
  - [x] ✅ Lista de posts do usuário
  - [x] ✅ Tabs: Posts, Seguidores, Seguindo
  
- [x] ✅ Criar componente `ProfileHeader.tsx`
  - [x] ✅ Avatar, username, bio
  - [x] ✅ Estatísticas (seguidores, seguindo, posts)
  - [x] ✅ Botão de ação (seguir/seguindo/editar perfil)
  
- [x] ✅ Criar hook `useUserProfile.ts`
  - [x] ✅ Buscar dados do perfil
  - [x] ✅ Verificar se está seguindo
  - [x] ✅ Ações: seguir/unfollow
  
- [x] ✅ Criar componente `FollowButton.tsx`
  - [x] ✅ Estado: seguir/seguindo
  - [x] ✅ Loading state
  - [x] ✅ Feedback visual

**Tempo estimado:** 1-2 dias ✅

---

### 2. **Sistema de Comentários (UI)** (Prioridade ALTA) ✅ CONCLUÍDO
**Objetivo:** Permitir visualizar e criar comentários nos posts.

#### Tarefas:
- [x] ✅ Criar componente `CommentList.tsx`
  - [x] ✅ Lista de comentários
  - [x] ✅ Avatar e username do autor
  - [x] ✅ Data do comentário formatada
  
- [x] ✅ Criar componente `CommentForm.tsx`
  - [x] ✅ Input de texto
  - [x] ✅ Botão enviar
  - [x] ✅ Validação
  - [x] ✅ Loading state
  
- [x] ✅ Integrar comentários no `PostCard.tsx`
  - [x] ✅ Modal do Ant Design
  - [x] ✅ Mostrar comentários ao clicar
  - [x] ✅ Formulário para criar comentário
  
- [x] ✅ Criar hook `useComments.ts`
  - [x] ✅ Buscar comentários
  - [x] ✅ Criar comentário
  - [x] ✅ Loading states

**Tempo estimado:** 1 dia ✅

---

### 3. **Upload de Imagens** (Prioridade MÉDIA-ALTA) ✅ CONCLUÍDO
**Objetivo:** Substituir URL por upload real de imagens.

#### Opções de Implementação:
1. **Cloudinary** ✅ (escolhido - fácil e gratuito)
2. AWS S3 (mais complexo, mas escalável)
3. Local storage (apenas para desenvolvimento)

#### Tarefas:
- [x] ✅ Escolher serviço de upload (Cloudinary)
- [x] ✅ Configurar credenciais no `.env` (documentado em CLOUDINARY_SETUP.md)
- [x] ✅ Criar API route `/api/upload/image`
  - [x] ✅ Validar arquivo (tipo, tamanho)
  - [x] ✅ Upload para Cloudinary
  - [x] ✅ Retornar URL da imagem
  
- [x] ✅ Atualizar `CreatePostForm.tsx`
  - [x] ✅ Input de arquivo (Upload do Ant Design)
  - [x] ✅ Preview da imagem
  - [x] ✅ Upload antes de criar post
  - [x] ✅ Loading state durante upload
  
- [x] ✅ `PostCard.tsx` já exibe imagens corretamente

**Tempo estimado:** 1-2 dias ✅

---

### 4. **Página de Busca** (Prioridade MÉDIA) ✅ CONCLUÍDO
**Objetivo:** Permitir buscar usuários.

#### Tarefas:
- [x] ✅ Criar página `/search/page.tsx`
  - [x] ✅ Input de busca
  - [x] ✅ Lista de resultados
  - [x] ✅ Loading state
  - [x] ✅ Empty state
  
- [x] ✅ Criar componente `UserCard.tsx`
  - [x] ✅ Avatar, username, bio
  - [x] ✅ Botão seguir/seguindo
  - [x] ✅ Link para perfil
  
- [x] ✅ Criar hook `useSearch.ts`
  - [x] ✅ Buscar usuários
  - [x] ✅ Debounce na busca
  - [x] ✅ Loading states

**Tempo estimado:** 0.5-1 dia ✅

---

### 5. **Melhorias e Polimento** (Prioridade MÉDIA)
**Objetivo:** Melhorar UX e corrigir pequenos problemas.

#### Tarefas:
- [ ] Página de notificações (`/notifications`)
  - [ ] Lista de notificações
  - [ ] Marcar como lida
  - [ ] Links para posts/usuários
  
- [ ] Melhorar feedback visual
  - [ ] Toasts mais informativos
  - [ ] Loading skeletons
  - [ ] Animações suaves
  
- [ ] Responsividade
  - [ ] Mobile-friendly
  - [ ] Tablet layout
  
- [ ] Tratamento de erros
  - [ ] Páginas de erro
  - [ ] Mensagens amigáveis

**Tempo estimado:** 1 dia

---

## 🎨 Considerações de Design

### Ant Design
- Já configurado e funcionando
- Usar componentes do Ant Design sempre que possível
- Manter consistência visual

### Imagens
- **Tamanho máximo:** 5MB
- **Formatos aceitos:** JPG, PNG, WebP
- **Dimensões recomendadas:** 1200x1200px (posts), 400x400px (avatar)

### Performance
- Lazy loading de imagens
- Virtual scrolling para listas grandes (se necessário)
- Otimização de re-renders

---

## 🔧 Decisões Técnicas Pendentes

### Upload de Imagens
- [ ] Decidir serviço (Cloudinary recomendado)
- [ ] Configurar credenciais
- [ ] Testar upload

### Comentários
- [ ] Modal ou seção expansível? (Recomendado: Modal)
- [ ] Paginação ou load more? (Recomendado: Load more)

### Perfil
- [ ] Edição inline ou modal? (Recomendado: Modal)
- [ ] Upload de avatar? (Sim, usar mesmo serviço de imagens)

---

## 📝 Notas

### O que já funciona:
- ✅ Autenticação completa
- ✅ Feed com infinite scroll
- ✅ Criar posts (com URL de imagem)
- ✅ Curtir posts
- ✅ WebSocket configurado
- ✅ Notificações em tempo real

### O que precisa ser feito:
- ✅ Ver próprio perfil e posts - CONCLUÍDO
- ✅ Ver perfis de outros usuários - CONCLUÍDO
- ✅ Seguir/deixar de seguir - CONCLUÍDO
- ✅ Comentários (UI) - CONCLUÍDO
- ✅ Upload de imagens - CONCLUÍDO
- ✅ Busca de usuários - CONCLUÍDO

---

## 🚀 Como Começar na Próxima Semana

1. **Começar com Perfis** (mais importante e mais usado)
   - Criar página de perfil
   - Criar componentes necessários
   - Testar seguir/unfollow

2. **Depois Comentários** (complementa posts)
   - Criar UI de comentários
   - Integrar com PostCard
   - Testar criação e visualização

3. **Depois Upload** (melhora UX)
   - Configurar serviço
   - Implementar upload
   - Atualizar formulários

4. **Por último Busca** (nice to have)
   - Criar página
   - Integrar com API existente

---

## 📊 Métricas de Sucesso

Ao final da próxima semana, o projeto deve ter:
- ✅ Usuários podem ver seus próprios perfis
- ✅ Usuários podem ver perfis de outros
- ✅ Usuários podem seguir/deixar de seguir
- ✅ Usuários podem comentar em posts
- ✅ Usuários podem fazer upload de imagens
- ✅ Usuários podem buscar outros usuários

---

**Última atualização:** 2025-11-25
**Próxima revisão:** Início da próxima semana

