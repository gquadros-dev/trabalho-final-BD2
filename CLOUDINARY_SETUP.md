# Configuração do Cloudinary

O projeto usa Cloudinary para upload de imagens. Para usar essa funcionalidade, você precisa configurar as credenciais.

## 📝 Passos para Configurar

### 1. Criar conta no Cloudinary

1. Acesse https://cloudinary.com/users/register/free
2. Crie uma conta gratuita (não precisa de cartão de crédito)
3. Confirme seu email
4. Acesse o [Dashboard](https://console.cloudinary.com/)

### 2. Obter Credenciais

No Dashboard do Cloudinary, você encontrará suas credenciais na página principal:

- **Cloud Name**: Aparece no topo do dashboard (ex: `dxyz123abc`)
- **API Key**: Encontrado em "Account Details" (ex: `123456789012345`)
- **API Secret**: Clique em "Reveal" para mostrar (ex: `abcdefghijklmnopqrstuvwxyz123456`)

**Dica:** As credenciais aparecem assim:
```
Cloud name: dxyz123abc
API Key: 123456789012345
API Secret: [Clique em "Reveal"]
```

### 3. Configurar Variáveis de Ambiente

#### Opção A: Usando Docker Compose (Recomendado)

Crie um arquivo `.env` na raiz do projeto:

```env
CLOUDINARY_CLOUD_NAME=seu-cloud-name-aqui
CLOUDINARY_API_KEY=sua-api-key-aqui
CLOUDINARY_API_SECRET=seu-api-secret-aqui
```

O `docker-compose.yml` já está configurado para ler essas variáveis automaticamente!

#### Opção B: Desenvolvimento Local (sem Docker)

Crie um arquivo `.env.local` na raiz do projeto:

```env
CLOUDINARY_CLOUD_NAME=seu-cloud-name-aqui
CLOUDINARY_API_KEY=sua-api-key-aqui
CLOUDINARY_API_SECRET=seu-api-secret-aqui
```

### 4. Reiniciar o Servidor

Após configurar as variáveis:

```bash
# Se estiver usando Docker
docker compose down
docker compose up -d

# Se estiver rodando localmente
# Pare o servidor (Ctrl+C) e inicie novamente
npm run dev
```

## 🧪 Testar a Configuração

1. Acesse http://localhost:3000
2. Faça login
3. Vá para o Feed
4. Clique em "Upload" no formulário de criar post
5. Selecione uma imagem
6. Você deve ver:
   - ✅ Mensagem "Imagem carregada com sucesso!"
   - ✅ Preview da imagem
   - ✅ Nenhum erro no console

## ⚠️ Importante

- **Nunca commite** o arquivo `.env` ou `.env.local` no Git
- O arquivo `.env` já está no `.gitignore`
- A conta gratuita tem:
  - 25 GB de armazenamento
  - 25 GB de largura de banda/mês
  - Suficiente para desenvolvimento e testes

## 🐛 Troubleshooting

### Erro: "Cloudinary não configurado"
- Verifique se as variáveis estão no `.env` ou `.env.local`
- Reinicie o servidor após adicionar as variáveis
- Verifique se os nomes das variáveis estão corretos (case-sensitive)

### Erro: "Invalid API Key"
- Verifique se copiou a API Key corretamente
- Certifique-se de que não há espaços extras

### Erro: "Upload failed"
- Verifique se a imagem é JPG, PNG ou WebP
- Verifique se a imagem tem menos de 5MB
- Verifique a conexão com a internet

## 📚 Recursos

- [Documentação Cloudinary](https://cloudinary.com/documentation)
- [Plano Gratuito](https://cloudinary.com/pricing)
- [Dashboard Cloudinary](https://console.cloudinary.com/)

