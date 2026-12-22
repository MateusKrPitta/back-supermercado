<div align="center">

# ⚙️ SuperOfertas — Backend API

**API REST multiempresa para gestão de encartes promocionais, catálogo de produtos, capas/temas e uploads de imagens para supermercados.**

![AdonisJS](https://img.shields.io/badge/AdonisJS-7-5A45FF?style=for-the-badge&logo=adonisjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-Better_SQLite3-003B57?style=for-the-badge&logo=sqlite&logoColor=white)
![Lucid ORM](https://img.shields.io/badge/Lucid_ORM-22-5A45FF?style=for-the-badge)
![Sharp](https://img.shields.io/badge/Sharp-Image_Processing-99CC00?style=for-the-badge)

</div>

---

## ✨ Funcionalidades Principais

- **Autenticação por Access Token (Bearer)** com suporte a múltiplos usuários e perfis (**Admin** e **Empresa**).
- **Arquitetura Multiempresa**: produtos, encartes e temas próprios isolados por empresa, além de suporte a temas globais.
- **Gestão de Produtos**: CRUD completo com paginação, filtros por categoria e busca.
- **Gestão de Capas & Temas**: armazenamento de temas personalizados (Post e Story) e presets visuais.
- **Gestão de Encartes Promocionais**: criação, edição, listagem, exclusão e **duplicação** de encartes.
- **Upload e Processamento de Imagens**: recebimento de imagens com otimização via `sharp` e armazenamento estático em `public/uploads`.
- **Painel Administrativo**: dashboard gerencial, CRUD de empresas, redefinição de senha e execução de seed.

---

## 🛠️ Tecnologias Utilizadas

| Camada | Tecnologia |
| :--- | :--- |
| **Framework** | [AdonisJS 7](https://adonisjs.com/) + [TypeScript](https://www.typescriptlang.org/) |
| **ORM & Migrations** | [Lucid ORM](https://lucid.adonisjs.com/) |
| **Banco de Dados** | [SQLite (`better-sqlite3`)](https://github.com/WiseLibs/better-sqlite3) |
| **Autenticação** | `@adonisjs/auth` (Access Tokens) |
| **Validação** | [VineJS](https://vinejs.dev/) |
| **Processamento de Imagens** | [Sharp](https://sharp.pixelplumbing.com/) |
| **Testes** | [Japa](https://japa.dev/) |
| **Qualidade de Código** | ESLint + Prettier |

---

## 📡 Principais Endpoints (`/api`)

| Grupo | Método | Rota | Descrição |
| :--- | :---: | :--- | :--- |
| **Health** | `GET` | `/` | Status online da API |
| **Auth** | `POST` | `/api/auth/login` | Autenticação e emissão de token |
| **Auth** | `GET` | `/api/auth/me` | Dados do usuário e empresa autenticados |
| **Auth** | `POST` | `/api/auth/logout` | Encerra a sessão/token atual |
| **Perfil** | `GET` / `PUT` | `/api/profile` | Consulta e edição do perfil e empresa |
| **Perfil** | `PUT` | `/api/profile/password` | Alteração de senha |
| **Produtos** | `GET` / `POST` / `PUT` / `DELETE` | `/api/products` | CRUD de produtos da empresa |
| **Temas** | `GET` / `POST` / `PUT` / `DELETE` | `/api/themes` | CRUD de capas e temas (próprios + globais) |
| **Encartes** | `GET` / `POST` / `PUT` / `DELETE` | `/api/flyers` | CRUD de encartes promocionais |
| **Encartes** | `POST` | `/api/flyers/:id/duplicate` | Duplicação de encarte |
| **Uploads** | `POST` | `/api/uploads` | Upload de imagens |
| **Admin** | `GET` | `/api/admin/dashboard` | Indicadores administrativos |
| **Admin** | `GET` / `POST` / `PUT` / `DELETE` | `/api/admin/companies` | Gestão de empresas clientes |
| **Admin** | `POST` | `/api/admin/companies/:id/reset-password` | Redefinição de senha de empresa |
| **Admin** | `POST` | `/api/admin/seed` | Popular dados iniciais |

---

## 📁 Estrutura do Projeto

```text
backend/
├── app/
│   ├── controllers/        # Controladores HTTP (Auth, Products, Flyers, Themes, Uploads, Admin)
│   ├── exceptions/         # Tratamento global de exceções
│   ├── middleware/         # Middlewares de autenticação e permissão admin
│   ├── models/             # Models Lucid ORM
│   └── validators/         # Schemas de validação VineJS
├── config/                 # Configurações do AdonisJS (auth, cors, database, static, etc.)
├── database/
│   ├── migrations/         # Migrations do banco de dados
│   └── seeders/            # Seeders iniciais
├── public/
│   └── uploads/            # Arquivos de imagem enviados pelos usuários (ignorado no Git)
├── start/
│   ├── kernel.ts           # Registro de middlewares
│   └── routes.ts           # Definição das rotas da API
├── tests/                  # Testes automatizados (Japa)
├── .env.example            # Modelo de variáveis de ambiente
└── package.json
```

---

## 🚀 Como Executar Localmente

### Pré-requisitos
- [Node.js](https://nodejs.org/) **20+**

### Instalação e Execução

```bash
# 1. Clone o repositório
git clone https://github.com/MateusKrPitta/back-supermercado.git
cd back-supermercado

# 2. Instale as dependências
npm install

# 3. Configure as variáveis de ambiente
cp .env.example .env
node ace generate:key

# 4. Execute as migrations do banco de dados
node ace migration:run

# 5. Inicie o servidor em modo desenvolvimento
npm run dev
```

A API ficará disponível em `http://localhost:3333`.

---

## 📜 Scripts Disponíveis

| Comando | Descrição |
| :--- | :--- |
| `npm run dev` | Inicia o servidor AdonisJS em modo desenvolvimento |
| `npm run build` | Compila o projeto para produção em `build/` |
| `npm start` | Executa o servidor a partir do build compilado |
| `npm test` | Executa a suíte de testes com Japa |
| `npm run typecheck` | Verifica a tipagem TypeScript sem emitir arquivos |
| `npm run lint` | Executa o ESLint no projeto |
| `npm run format` | Formata o código com Prettier |

---

## 🔗 Repositório Relacionado

- **Frontend:** [MateusKrPitta/front-supermercado](https://github.com/MateusKrPitta/front-supermercado)

---

<div align="center">
  Feito com 💜 em AdonisJS para a plataforma SuperOfertas.
</div>
