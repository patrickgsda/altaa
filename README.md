# 🚀 Altaa.ai - Multi-tenant Platform

Sistema fullstack multi-tenant para gerenciamento de empresas e equipes com autenticação JWT, controle de permissões baseado em roles (OWNER/ADMIN/MEMBER) e sistema de convites.

---

## 📋 Stack Tecnológica

### Backend

- **Node.js 20** + **Express** + **TypeScript**
- **Prisma ORM** com PostgreSQL 15
- **JWT** em httpOnly cookies
- **Bcrypt** para hash de senhas
- **Zod** para validação

### Frontend

- **Next.js 14** (App Router) + **React 18**
- **TypeScript** + **Tailwind CSS**
- Client-side com fetch API

### Infraestrutura

- **Docker** + **Docker Compose**
- Health checks e graceful shutdown

---

## 🏗️ Estrutura do Projeto

```
.
├── apps/
│   ├── api/                # Backend Node.js + Express
│   │   ├── src/
│   │   │   ├── controllers/
│   │   │   ├── services/
│   │   │   ├── middleware/
│   │   │   ├── routes/
│   │   │   ├── validators/
│   │   │   ├── lib/
│   │   │   ├── types/
│   │   │   └── __tests__/
│   │   ├── Dockerfile
│   │   └── package.json
│   │
│   └── web/                # Frontend Next.js
│       ├── src/
│       │   ├── app/
│       │   ├── components/
│       │   ├── hooks/
│       │   ├── lib/
│       │   └── types/
│       ├── Dockerfile
│       └── package.json
│
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
│
├── docker-compose.yml
└── .env
```

---

## 🚀 Instalação e Execução

### 1. Pré-requisitos

- Docker & Docker Compose instalados
- Node.js 20+ (se rodar sem Docker)
- PostgreSQL 15+ (se rodar sem Docker)

### 2. Clone e Configure

```bash
# Clone o repositório
git clone <seu-repositorio>
cd altaa

# O arquivo .env já está configurado
# Edite se necessário (DATABASE_URL, JWT_SECRET, etc.)
```

### 3. Executar com Docker (Recomendado)

```bash
# Sobe todos os serviços (DB + API + Web)
docker-compose up -d

# Aguarde os serviços subirem, então aplica migrations
docker-compose exec api npx prisma migrate dev

# Popula dados iniciais
docker-compose exec api npx prisma db seed

# Acesse:
# Frontend: http://localhost:3000
# Backend: http://localhost:4000
# Health check: http://localhost:4000/health
```

### 4. Executar Localmente (Sem Docker)

```bash
# Backend
cd apps/api
npm install
npx prisma generate
npx prisma migrate dev
npx prisma db seed
npm run dev

# Frontend (novo terminal)
cd apps/web
npm install
npm run dev
```

---

## 📚 Funcionalidades Implementadas

### ✅ Autenticação

- Signup com validação de email
- Login com JWT em httpOnly cookie
- Logout
- Signup via convite (aceita token)

### ✅ Empresas

- Criar empresa (vira OWNER automaticamente)
- Listar empresas do usuário (paginado)
- Selecionar empresa ativa
- Visualizar membros

### ✅ Sistema de Convites

- Convidar usuário por email (ADMIN+)
- Link de convite com token único
- Expiração configurável (7 dias padrão)
- Aceitar convite (cria usuário se não existir)
- Evita duplicatas

### ✅ Gestão de Membros

- Listar membros da empresa
- Remover membro (ADMIN+)
- Proteção: não pode remover último OWNER
- Proteção: ADMIN não remove OWNER
- Cleanup automático de activeCompanyId

### ✅ Permissões (RBAC)

- OWNER (nível 3): acesso total
- ADMIN (nível 2): convites, remoção de MEMBER
- MEMBER (nível 1): leitura

---

## 🔐 Segurança

- Senhas hasheadas com bcrypt (10 salt rounds)
- JWT em httpOnly cookies (previne XSS)
- SameSite=strict (previne CSRF)
- Validação de input com Zod
- CORS configurado

---

## 📊 Modelos do Banco

### User

- id, email (unique), passwordHash, name
- activeCompanyId (empresa selecionada)

### Company

- id, name, logoUrl

### Membership (junction)

- userId + companyId (unique)
- role: OWNER | ADMIN | MEMBER
- joinedAt

### Invite

- token (unique), email, expiresAt, acceptedAt
- companyId, invitedById

---

## 🎯 Casos de Teste (Checklist Altaa)

1. **✅ Paginação**: GET /companies retorna `{ data, pagination }`
2. **✅ Proteção 403**: Não pode selecionar empresa sem ser membro
3. **✅ Último OWNER**: Não pode remover último OWNER
4. **✅ ADMIN vs OWNER**: ADMIN não remove OWNER
5. **✅ Cleanup activeCompanyId**: Remove e seta outra empresa ou null
6. **✅ Expiração de convite**: Valida `expiresAt`
7. **✅ Duplicatas**: Retorna convite existente válido

---

## 🌐 Variáveis de Ambiente

```env
# Database
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/altaa"

# Backend
PORT=4000
NODE_ENV=development

# JWT
JWT_SECRET="your-super-secret-key-change-in-production"
JWT_EXPIRES_IN="7d"

# Frontend
NEXT_PUBLIC_API_URL="http://localhost:4000"

# Convites
INVITE_EXPIRATION_DAYS=7
INVITE_BASE_URL="http://localhost:3000"
```

---

## 📦 Scripts Disponíveis

### Backend (apps/api)

```bash
npm run dev         # Dev com tsx watch
npm run build       # Build TypeScript
npm start           # Produção
npm test            # Jest tests
```

### Frontend (apps/web)

```bash
npm run dev         # Dev mode
npm run build       # Build Next.js
npm start           # Produção
npm run lint        # ESLint
```

---

## 📚 Documentação da API (Swagger)

A API possui documentação interativa completa via Swagger/OpenAPI.

### Acessar Documentação

```bash
# Com Docker
docker-compose up -d
# Acesse: http://localhost:4000/api-docs

# Sem Docker
cd apps/api
npm run dev
# Acesse: http://localhost:4000/api-docs
```

### Recursos da Documentação

- **Interface Interativa**: Teste todos os endpoints diretamente
- **Schemas Completos**: Visualize estrutura de dados
- **Exemplos de Request/Response**: Para cada endpoint
- **Autenticação**: Configure cookies no Swagger UI
- **JSON Export**: Baixe spec OpenAPI em `/api-docs.json`

---

## 📝 Endpoints da API

### Auth

- `POST /auth/signup` - Criar conta
- `POST /auth/login` - Login
- `POST /auth/logout` - Logout
- `GET /auth/me` - Dados do usuário
- `POST /auth/accept-invite` - Aceitar convite

### Company

- `POST /company` - Criar empresa (vira OWNER)
- `GET /companies` - Listar empresas (paginado)
- `POST /company/:id/select` - Selecionar empresa
- `POST /company/:id/invite` - Convidar usuário (ADMIN+)
- `GET /company/:id/members` - Listar membros (MEMBER+)
- `DELETE /company/:id/members/:memberId` - Remover membro (ADMIN+)
- `GET /company/:id` - Detalhes da empresa (MEMBER+)

**📖 Documentação completa:** http://localhost:4000/api-docs

---

## 🚀 Comandos Rápidos

### Setup Completo (primeira vez)

```bash
# Clone e entre na pasta
git clone <repo>
cd altaa

# Suba tudo com Docker
docker-compose up -d

# Migrations e seed
docker-compose exec api npx prisma migrate dev
docker-compose exec api npx prisma db seed

# Acesse http://localhost:3000
```

### Desenvolvimento Diário

```bash
# Ver logs
docker-compose logs -f api
docker-compose logs -f web

# Restartar serviço
docker-compose restart api

# Nova migration
docker-compose exec api npx prisma migrate dev --name descricao
```

### Debug

```bash
# Conectar ao banco
docker-compose exec db psql -U postgres -d altaa

# Ver tabelas
\dt

# Ver dados
SELECT * FROM "User";
SELECT * FROM "Company";
SELECT * FROM "Membership";
SELECT * FROM "Invite";

# Resetar banco (CUIDADO!)
docker-compose exec api npx prisma migrate reset
```

---

## 🔐 Credenciais de Teste

Após executar o seed, você pode usar:

```
owner@altaa.ai / password123 (OWNER)
admin@altaa.ai / password123 (ADMIN)
member@altaa.ai / password123 (MEMBER)
```

---

## 👨‍💻 Autor

patrickgsda
Desenvolvido para o desafio técnico da **Altaa Digital**  
Data de entrega: 17/11/2025
Tempo de desenvolvimento: ~12 horas

---

## 🚀 Próximos Passos

### Para Iniciar o Projeto

1. **Instalar dependências da raiz:**

   ```bash
   cd altaa
   npm install
   ```

2. **Gerar Prisma Client:**

   ```bash
   npx prisma generate
   ```

3. **Iniciar com Docker:**

   ```bash
   docker-compose up -d
   docker-compose exec api npx prisma migrate dev
   docker-compose exec api npx prisma db seed
   ```

4. **Acessar:**
   - Frontend: http://localhost:3000
   - API: http://localhost:4000
   - Swagger Docs: http://localhost:4000/api-docs

### Credenciais de Teste

```
owner@altaa.ai / password123 (OWNER)
admin@altaa.ai / password123 (ADMIN)
member@altaa.ai / password123 (MEMBER)
```
