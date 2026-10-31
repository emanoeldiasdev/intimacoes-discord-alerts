# Guia de consulta rápida

Resumo dos padrões deste projeto para consultar durante o hackathon.

## Começar do zero

```bash
npx @nestjs/cli new nome-do-projeto --package-manager npm
npm install @nestjs/config @nestjs/typeorm typeorm pg
npm install class-validator class-transformer
npm install @nestjs/event-emitter
docker compose up -d
npm run start:dev
```

- Nest 12 é ESM: **todo import local termina em `.js`** (`'./app.service.js'`).
- `nest g resource nome` gera módulo + controller + service + DTOs. Apague o que não usar.
- `nest g service x` **antes** de existir `x.module.ts` registra o service no `AppModule`: confira.

## Fluxo do sistema

```
POST /intimacoes
  → ValidationPipe valida o DTO (400 se inválido)
  → DistribuicaoService.escolherColaborador()   (menor fila de PENDENTES)
  → INSERT já com o colaborador                 (409 se numeroProcesso repetido)
  → emit('intimacao.atribuida')                 (só se tiver colaborador)
  → resposta 201
        ↘ NotificacaoListener (async) → Notifier → Discord   (erro só vai pro log)
```

## Módulos e injeção de dependência

| Quero... | Faço |
|---|---|
| Usar um repository num service | `TypeOrmModule.forFeature([Entidade])` no **módulo do service** + `@InjectRepository(Entidade)` no construtor |
| Usar o service do módulo A no módulo B | `exports: [ServiceA]` no A **e** `imports: [ModuloA]` no B |
| Injetar por interface | token `Symbol` + `{ provide: TOKEN, useClass: Impl }` + `@Inject(TOKEN)` |
| Ler `.env` | `ConfigModule.forRoot({ isGlobal: true })` + `config.getOrThrow('VAR')` |

**Nunca** coloque em `providers` um service de outro módulo: isso cria uma segunda instância e quebra com `Nest can't resolve dependencies`.

## Entidades

```ts
// Lado N (tem a FK colaboradorId): UM objeto
@ManyToOne(() => Colaborador, (c) => c.intimacoes, { nullable: true })
colaborador: Relation<Colaborador> | null;

// Lado 1 (sem coluna, só navegação): LISTA
@OneToMany(() => Intimacao, (i) => i.colaborador)
intimacoes: Relation<Intimacao>[];
```

- `Relation<>` é obrigatório em ESM (senão: `Cannot access 'X' before initialization`).
- Número de processo, CPF, CEP → `string`, nunca `number`.
- `@Column({ unique: true })` → o **banco** garante que não duplica.
- `synchronize: true` só em desenvolvimento. Renomear entidade deixa a tabela velha órfã (`docker compose down -v` zera tudo).

## Validação (DTO)

```ts
// main.ts
app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));

// dto
@IsString() @IsNotEmpty() numeroProcesso: string;
// formato CNJ: @Matches(/^\d{7}-\d{2}\.\d{4}\.\d\.\d{2}\.\d{4}$/)
```

Parâmetro numérico na rota: `@Param('id', ParseIntPipe) id: number`.

## 409 em duplicidade

```ts
try {
  return await this.repo.save(entidade);          // return AWAIT, senão o catch não pega
} catch (error) {
  if (error instanceof QueryFailedError &&
      (error.driverError as { code?: string }).code === '23505') {   // unique_violation
    throw new ConflictException('Já existe');
  }
  throw error;                                     // qualquer outro erro sobe normal
}
```

- `repo.create(dto)` **não** grava: só monta o objeto. Quem grava é o `save`.
- Para importação em lote (ex.: várias intimações do DJEN), em vez de lançar 409, **pule** a duplicada e siga.

## Fila mais curta

```ts
this.colaboradorRepository
  .createQueryBuilder('colaborador')
  .leftJoin('colaborador.intimacoes', 'intimacao',
            'intimacao.status = :status', { status: StatusIntimacao.PENDENTE })  // filtro NO ON
  .where('colaborador.ativo = :ativo', { ativo: true })
  .groupBy('colaborador.id')
  .orderBy('COUNT(intimacao.id)', 'ASC')   // COUNT(coluna), nunca COUNT(*)
  .addOrderBy('colaborador.id', 'ASC')     // desempate determinístico
  .limit(1)
  .getOne();
```

| Pegadinha | Efeito |
|---|---|
| `INNER JOIN` ou filtro da tabela da direita no `WHERE` | Colaborador com fila zero **some** |
| `COUNT(*)` | Fila zero conta como **1** |
| Sem `ORDER BY` de desempate | Postgres devolve em qualquer ordem |
| `.orderBy()` duas vezes | O segundo **substitui** o primeiro, use `.addOrderBy()` |
| `getRawMany()` com `COUNT` | Volta como **string**, converta com `Number()` |
| Concatenar valor no SQL | SQL injection, use sempre `:parametro` |

## Eventos e alerta

```ts
// app.module
EventEmitterModule.forRoot()

// quem emite (depois do save dar certo)
this.eventEmitter.emit('intimacao.atribuida', new IntimacaoAtribuidaEvent(intimacao, colaborador));

// quem escuta
@OnEvent('intimacao.atribuida', { async: true })   // async: não atrasa a resposta
async handle(evento: IntimacaoAtribuidaEvent) {
  try { await this.notifier.enviar(msg); }
  catch (error) { this.logger.error('Falha no alerta', error instanceof Error ? error.stack : String(error)); }
}
```

- Discord: `POST` na URL do webhook com `{ "content": "texto" }`. Responde **204**.
- `fetch` **não** lança erro em 4xx/5xx: cheque `if (!resposta.ok) throw ...`.
- Coloque timeout: `signal: AbortSignal.timeout(5000)`.
- Importe interface usada em construtor com `type`: `import { NOTIFIER, type Notifier }`.

## Testar rápido

- Cliente HTTP visual (Insomnia, Postman, Thunder Client), porque o `curl` no Windows corrompe acentos.
- DBeaver: `localhost:5434`, credenciais do `.env`.
- Conferir a query "na mão" no DBeaver **antes** de escrever o QueryBuilder.

## O que muda no hackathon real (API do DJEN/CNJ)

- No lugar do `POST` manual, um service que **busca** as intimações na API (`fetch`) e chama a mesma lógica de criar + distribuir para cada uma.
- Agendamento periódico: `npm install @nestjs/schedule` + `@Cron(...)`.
- Duplicidade vira regra central: a mesma intimação vai aparecer em buscas seguidas → pular, não falhar.
- Mapear os campos da resposta da API para o DTO (confira a documentação no dia).
