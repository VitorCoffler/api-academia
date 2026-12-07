# api-academia
API RESTful para gerenciamento de academias, desenvolvida com Node.js, Express, TypeScript, Prisma ORM e MySQL. O projeto permite gerenciar planos de academia, com operações CRUD, validações, regras de negócio, filtros, ordenação e paginação. Desenvolvido como trabalho final da disciplina de Back-End II.
# API Academia

API RESTful para gerenciar os planos de uma academia, feita com Express 5, TypeScript, Prisma 7 e MySQL.

**Tema:** Academia
**Recurso:** `/planos`

## Campos do plano

| Campo | Tipo | Observação |
|---|---|---|
| id | inteiro | gerado automaticamente |
| nome | texto | obrigatório, único |
| valorMensal | decimal | obrigatório, maior que zero |
| duracaoMeses | inteiro | obrigatório, entre 1 e 24 |
| descricao | texto | opcional |
| ativo | booleano | padrão `true` |
| criadoEm | data | automático |
| atualizadoEm | data | automático |

## Rotas

| Método | Rota | Descrição | Status de sucesso |
|---|---|---|---|
| GET | `/planos` | Lista com busca, filtro, ordenação e paginação | 200 |
| GET | `/planos/estatisticas` | Rota extra do tema (ajuste para a sua) | 200 |
| GET | `/planos/:id` | Busca um plano | 200 |
| POST | `/planos` | Cria um plano | 201 (com `Location`) |
| PUT | `/planos/:id` | Substitui um plano | 200 |
| PATCH | `/planos/:id` | Atualiza parcialmente | 200 |
| DELETE | `/planos/:id` | Remove um plano | 204 |
| GET | `/docs` | Swagger UI | 200 |

### Listagem (query string)

- `busca`: texto no nome ou na descrição
- `ativo`: `true` ou `false`
- `ordenar` e `direcao`: ordenação
- `pagina` e `limite`: paginação (limite máximo 100)

Resposta: `{ "dados": [], "total": 0, "pagina": 1, "limite": 10 }`

## Regras de negócio

| Regra | Status |
|---|---|
| Duração deve estar entre 1 e 24 meses | 422 |
| Valor mensal deve ser maior que zero | 422 |
| Nome do plano deve ser único | 409 |
| Plano ativo não pode ser removido | 409 |

## Outros status

| Status | Quando |
|---|---|
| 400 | Corpo ou parâmetro inválido |
| 404 | Plano ou rota inexistente |
| 405 | Método não permitido |
| 415 | Requisição sem `Content-Type: application/json` |

## Como rodar do zero

Pré-requisitos: Node.js e MySQL instalados e em execução.

1. Instale as dependências (o `postinstall` gera o Prisma Client):
   ```bash
   npm install
   ```
2. Crie o arquivo `.env` a partir do exemplo:
   ```bash
   cp .env.example .env
   ```
3. Abra o `.env` e coloque a sua `DATABASE_URL` com usuário, senha e um banco novo, por exemplo:
   ```
   DATABASE_URL="mysql://root:suasenha@localhost:3306/api_academia"
   ```
4. Crie as tabelas com as migrations:
   ```bash
   npx prisma migrate deploy
   ```
5. Popule o banco com os dados iniciais:
   ```bash
   npx prisma db seed
   ```
6. Gere o build e inicie o servidor:
   ```bash
   npm run build
   npm start
   ```
7. Acesse:
   - API: http://localhost:3000/planos
   - Documentação: http://localhost:3000/docs

## Desenvolvimento

```bash
npm run dev
```

## Testes no Postman

Importe os arquivos da pasta `postman` (collection e environment **Local**). Rode `npx prisma db seed`, reinicie o servidor e execute o Collection Runner.