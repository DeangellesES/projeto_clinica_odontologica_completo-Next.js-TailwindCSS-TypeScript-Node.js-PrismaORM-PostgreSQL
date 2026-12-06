# 🦷 DentaCare / Clínica Sorrir — Sistema de Odontologia

Aplicação web completa para gestão de clínica odontológica, composta por um **site institucional para pacientes**, um **dashboard administrativo para dentistas** e uma **API REST** responsável pelas regras de negócio e persistência de dados.

O projeto foi pensado para cobrir o fluxo real de uma clínica: divulgação dos serviços, agendamento online pelo paciente e controle interno da agenda/equipe pelo painel.

## ✨ Visão geral

O ecossistema é dividido em 3 módulos:

- **`odontologia-frontend/`** — Site público (Next.js) com apresentação da clínica, serviços, FAQ e fluxo de agendamento em etapas.
- **`dashboard-dentista/`** — Painel interno (Next.js) com autenticação, visão de agenda, resumo diário/semanal e gestão de pacientes.
- **`odontologia-backend/`** — API (Node.js + Express + Prisma + PostgreSQL) com autenticação JWT, CRUD de agendamentos e consulta de disponibilidade.

## 🧱 Arquitetura

```text
[Paciente / Browser]
        |
        v
odontologia-frontend (Next.js)  ----\
                                      \-->  odontologia-backend (Express API)  --> PostgreSQL
                                      /                ^
dashboard-dentista (Next.js)   -------/                 |
        ^                                         JWT Auth
        |
[Dentista / Equipe]
```

### Como os módulos se comunicam

- O **frontend público** consome a API para:
  - consultar horários ocupados por data (`GET /appointments/disponibilidade`);
  - criar um novo agendamento (`POST /appointments/servico`).
- O **dashboard** consome a API para:
  - cadastro/login de dentistas (`/auth/register`, `/auth/login`);
  - listar, criar, editar e excluir agendamentos (`/appointments/servico`) com token JWT.
- O **backend** centraliza validações, normalização de data/hora, regra de conflito de horário e autenticação.

## 🚀 Funcionalidades

### Site público (`odontologia-frontend`)
- Landing page com seções institucionais (topo, serviços, perguntas frequentes, contato e rodapé).
- Fluxo de agendamento em 5 etapas:
  1. escolha do serviço;
  2. escolha do dentista;
  3. seleção de data e horário (com bloqueio de horários ocupados);
  4. dados do paciente;
  5. confirmação.
- Consulta dinâmica de disponibilidade por data na API.
- Feedback ao usuário para conflitos de horário (HTTP 409) e erros de validação.

### Dashboard do dentista (`dashboard-dentista`)
- Cadastro e login com código de convite (`inviteCode`).
- Sessão persistida no `localStorage` e injeção automática de token via interceptor Axios.
- Logout e redirecionamento automático em caso de token inválido/expirado (401).
- **Dashboard/Resumo**:
  - agendamentos do dia;
  - pacientes a serem atendidos;
  - próximo horário;
  - consultas da semana.
- **Agenda**:
  - calendário com marcação de dias com agendamento;
  - visualização dos atendimentos do dia selecionado.
- **Pacientes**:
  - listagem derivada dos agendamentos;
  - busca por nome/telefone;
  - edição e exclusão (com atualização/exclusão dos agendamentos vinculados).
- Modal de novo agendamento com autocomplete básico por paciente existente e seleção de horários disponíveis.
- Atualização automática da lista (polling + refresh ao voltar o foco da janela).

### API (`odontologia-backend`)
- Health check: `GET /`.
- Autenticação:
  - `POST /auth/register` — cria usuário dentista (exige `inviteCode`).
  - `POST /auth/login` — retorna usuário + JWT.
- Agendamentos:
  - `GET /appointments/disponibilidade?data=YYYY-MM-DD` — horários livres/ocupados do dia.
  - `POST /appointments/servico` — cria agendamento (público, usado pelo site).
  - `GET /appointments/servico` — lista agendamentos (protegido).
  - `PUT /appointments/servico/:id` — atualiza agendamento (protegido).
  - `DELETE /appointments/servico/:id` — remove agendamento (protegido).
- Middleware de autenticação Bearer JWT.
- Tratamento centralizado de erros.
- Validação/normalização de datas (`YYYY-MM-DD` ou `DD/MM/YYYY`) e horários (`HH:mm`).

## 🛠️ Stack técnica

### Backend
- **Node.js + TypeScript**
- **Express 5** (API REST)
- **Prisma 7** + `@prisma/adapter-pg` + `pg` (ORM/acesso ao PostgreSQL)
- **PostgreSQL** (banco relacional)
- **JWT (`jsonwebtoken`)** para autenticação
- **bcrypt** para hash de senha
- **dotenv**, **cors**
- **ts-node-dev** para desenvolvimento

### Frontend público
- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS 4**
- **Axios** (requisições HTTP)
- **react-datepicker** (seleção de data)
- **Swiper** (carrosséis, quando aplicável)
- **Lucide React** (ícones)

### Dashboard
- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS 4**
- **Axios**
- **date-fns** + **react-day-picker** (datas/calendário)
- **shadcn/ui (base)** + utilitários (`clsx`, `tailwind-merge`, `class-variance-authority`)
- **React Icons / Lucide**

## 📁 Estrutura do projeto

```text
projeto-ondontologia/
├── odontologia-backend/          # API REST + Prisma
│   ├── prisma/
│   │   ├── schema.prisma         # Models User e Appointment
│   │   └── migrations/           # Histórico de migrations
│   ├── src/
│   │   ├── app.ts                # Bootstrap do Express
│   │   ├── server.ts             # Entry point
│   │   ├── config/               # env, database (Prisma/Pool)
│   │   ├── routes/               # auth e appointments
│   │   ├── controllers/          # regras HTTP de agendamento
│   │   ├── services/             # auth (register/login/token)
│   │   ├── middlewares/          # auth JWT e error handler
│   │   ├── utils/                # parse/normalização de data e hora
│   │   └── constants/            # horários disponíveis
│   └── package.json
├── odontologia-frontend/         # Site público (paciente)
│   ├── src/app/
│   │   ├── page.tsx              # Home
│   │   ├── home/                 # composição da landing
│   │   └── agendamento/          # fluxo de agendamento
│   ├── src/components/           # Cabecalho, Topo, Servicos, etc.
│   └── package.json
├── dashboard-dentista/           # Painel interno (dentista)
│   ├── src/app/
│   │   ├── page.tsx              # Gate de autenticação
│   │   ├── login/ cadastro/      # autenticação
│   │   └── dashboard/            # visão principal
│   ├── src/components/           # Calendário, Agenda, Pacientes, Modal
│   ├── src/contexts/             # AuthContext
│   ├── src/hooks/                # useAppointments
│   ├── src/lib/                  # api client + regras de agenda
│   └── package.json
└── README.md
```

## 🗃️ Modelo de dados (Prisma)

### `User`
| Campo | Tipo | Observação |
|---|---|---|
| `id` | `String (uuid)` | Identificador |
| `nome` | `String` | Nome do dentista |
| `email` | `String` | Único |
| `senha` | `String` | Hash bcrypt |
| `role` | `String` | Default: `dentista` |
| `createdAt` | `DateTime` | Criação |

### `Appointment`
| Campo | Tipo | Observação |
|---|---|---|
| `id` | `String (uuid)` | Identificador |
| `servico` | `String` | Tipo de serviço |
| `dentista` | `String` | Nome do profissional |
| `data` | `DateTime` | Data do atendimento |
| `hora` | `String` | Horário normalizado (`HH:mm`) |
| `nome` | `String` | Nome do paciente |
| `telefone` | `String` | Contato do paciente |
| `createdAt` | `DateTime` | Criação |

> Observação: os horários disponíveis são definidos em código (`08:00`–`19:00`, com intervalo de almoço) e a API bloqueia conflitos de horário na mesma data.

## 🔌 API (resumo de endpoints)

| Método | Rota | Auth | Descrição |
|---|---|---:|---|
| GET | `/` | Não | Health check |
| POST | `/auth/register` | Não | Cadastro de dentista (requer `inviteCode`) |
| POST | `/auth/login` | Não | Login e emissão de JWT |
| GET | `/appointments/disponibilidade?data=YYYY-MM-DD` | Não | Consulta horários livres/ocupados |
| POST | `/appointments/servico` | Não | Cria agendamento |
| GET | `/appointments/servico` | Sim | Lista agendamentos |
| PUT | `/appointments/servico/:id` | Sim | Atualiza agendamento |
| DELETE | `/appointments/servico/:id` | Sim | Remove agendamento |

## ⚙️ Configuração de ambiente

### Bac
