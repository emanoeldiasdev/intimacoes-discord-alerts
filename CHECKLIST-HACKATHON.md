# ✅ Checklist do hackathon

> Desafio: integrar a API do DJEN/CNJ, distribuir cada intimação para o colaborador com a **fila mais curta** e disparar um **alerta** quando ela for atribuída. Duração: **4 horas**.
>
> Padrões de código para consulta: [GUIA.md](GUIA.md)

---

## ☀️ Antes de sair

- [ ] Ler o [GUIA.md](GUIA.md) com calma (15 min)
- [ ] Deixar o **Docker Desktop** aberto e testar `docker compose up -d`
- [ ] Ter à mão o link deste repositório, o webhook do Discord, o **DBeaver** e um cliente HTTP (Insomnia ou Thunder Client)
- [ ] Água e algo para comer

---

## 🧭 Primeiros 30 minutos: entender antes de codar

- [ ] Ler o enunciado **inteiro** duas vezes e marcar as regras de negócio
- [ ] Perguntar aos organizadores **se pode usar IA e consultar projetos próprios**
- [ ] Abrir a documentação da **API do DJEN**:
  - [ ] Qual endpoint traz as intimações
  - [ ] Quais filtros aceita (data, tribunal, advogado...)
  - [ ] Formato do JSON de resposta
  - [ ] Se precisa de autenticação
- [ ] Fazer **uma** chamada na API pelo cliente HTTP antes de escrever código
- [ ] Anotar quais campos da API viram `numeroProcesso` e `conteudo`

---

## ⏱️ Divisão do tempo

| Tempo | O quê |
|---|---|
| 0:00 – 0:30 | Entender o enunciado e a API |
| 0:30 – 1:00 | Projeto, Docker e entidades (reaproveitar deste repo) |
| 1:00 – 2:15 | Buscar no DJEN → salvar → distribuir |
| 2:15 – 3:00 | Evento e alerta no Discord |
| 3:00 – 3:30 | Testar tudo e corrigir bugs |
| 3:30 – 4:00 | README, commit e preparar a apresentação |

---

## 🧠 Durante: ter em mente

- [ ] **Primeiro funcionar, depois melhorar.** Versão simples completa > versão perfeita pela metade.
- [ ] **Commit a cada coisa que funcionar.** Se quebrar, dá para voltar.
- [ ] **Duplicidade é central:** a mesma intimação vem em buscas seguidas, então **pule**, não lance erro.
- [ ] **Fila zero entra na conta:** `LEFT JOIN`, filtro de status no `ON`, `COUNT(intimacao.id)`.
- [ ] **Desempate determinístico:** `addOrderBy('colaborador.id', 'ASC')`.
- [ ] **Alerta não derruba nada:** `try/catch` no listener, erro só vai para o log.
- [ ] Testar a query no **DBeaver** antes de passar para o QueryBuilder.
- [ ] **Travou mais de 15 min num erro?** Ler a mensagem com calma, pedir ajuda ou simplificar e seguir.

---

## 🎤 Na apresentação

- [ ] Mostrar o fluxo ao vivo: **intimação chega → menor fila recebe → alerta no Discord**
- [ ] Explicar as decisões:
  - Por que o 409 (duplicidade) é garantido pelo **banco** e não por um `findOne`
  - Por que **LEFT JOIN** (colaborador com fila zero)
  - Por que a **interface Notifier** (trocar Discord por Telegram mudando uma linha)
- [ ] Dizer o que melhoraria com mais tempo:
  - Transação + lock contra requisições simultâneas
  - Retry do alerta
  - Testes automatizados

---

## 💙 Por último

Não precisa saber tudo de cabeça. Precisa saber **o que construir e por quê**, e isso já está aprendido. O resto é consulta.
