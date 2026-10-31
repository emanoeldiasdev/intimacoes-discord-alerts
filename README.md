# Intimações com alerta no Discord

API em NestJS que recebe intimações, distribui cada uma para o colaborador ativo com a **menor fila de pendentes** e avisa no **Discord** quando ela é atribuída.

Projeto de treino para um hackathon sobre a API do DJEN/CNJ. Aqui as intimações chegam por `POST` com dados fictícios.

## Stack

NestJS · TypeScript · TypeORM · PostgreSQL (Docker) · class-validator · @nestjs/event-emitter · webhook do Discord

## Regras de negócio

- Cada intimação vai para o colaborador **ativo** com **menos intimações pendentes**. Colaborador sem nenhuma também entra na conta.
- Empate: vence o colaborador de **menor id**.
- `numeroProcesso` é único: repetir responde **409 Conflict** e não atribui de novo.
- Depois de atribuída, o evento `intimacao.atribuida` dispara o alerta no Discord.
- Se o Discord falhar, a intimação continua atribuída. O erro só vai para o log.
- Sem colaborador ativo, a intimação é salva sem dono, para não se perder.

## Como rodar

Pré-requisitos: Node 20+ e Docker.

```bash
cp .env.example .env        # preencha DISCORD_WEBHOOK_URL
npm install
docker compose up -d        # Postgres na porta 5434
npm run start:dev
```

Na primeira execução, um seed cria 3 colaboradores.

## Endpoints

| Método | Rota | Descrição |
|---|---|---|
| `POST` | `/intimacoes` | Cria e atribui. Body: `{ "numeroProcesso": "...", "conteudo": "..." }` |
| `GET` | `/intimacoes` | Lista as intimações com o colaborador de cada uma |
| `PATCH` | `/intimacoes/:id/concluir` | Marca como `CONCLUIDA` (a fila do colaborador diminui) |
| `GET` | `/colaboradores` | Lista os colaboradores com a quantidade de pendentes |

## Estrutura

```
src/
  colaborador/    entidade, seed e GET /colaboradores
  intimacoes/     entidade, DTO, controller, service e evento
  distribuicao/   regra da fila mais curta (QueryBuilder com LEFT JOIN)
  notificacao/    interface Notifier, DiscordNotifier e listener do evento
```

Para trocar o Discord por outro canal (ex.: Telegram), basta criar outra classe que implemente `Notifier` e mudar o `useClass` em `notificacao.module.ts`.

## Melhorias possíveis

- Transação + lock pessimista: hoje duas requisições simultâneas podem enxergar a mesma "menor fila".
- Retry para o envio do alerta.
- Testes e2e do fluxo completo.
- Migrations no lugar de `synchronize: true`.

## Material de estudo

- [GUIA.md](GUIA.md): padrões usados no projeto e pegadinhas
- [CHECKLIST-HACKATHON.md](CHECKLIST-HACKATHON.md): checklist para o dia do hackathon
