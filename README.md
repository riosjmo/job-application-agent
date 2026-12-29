# Job Application Agent

Paste a job posting, and an AI agent proposes a tracker entry. You edit or approve it before anything is saved.

> **Status: in progress.** The database, shared validation and server foundation exist. The login, agent and UI do not yet.

## Design

The agent can only *propose*. It will have two tools: one that searches for similar applications (read-only) and one that submits a proposal. Creating an application takes a separate, logged-in approval.

This matters because a pasted posting is untrusted text. It could contain instructions aimed at the model. The worst a malicious posting should be able to do is create a bad proposal, which you then reject.

| Path | Contents |
|---|---|
| `shared/` | Zod schemas for the server and the UI |
| `server/` | Express API, Prisma schema and migrations |

## Roadmap

- [x] Database, validation, health check, CI workflow
- [ ] Login and applications API
- [ ] Agent and approval flow
- [ ] Board and review screen
- [ ] Evals and Cloud Run deployment

## Run it

Needs Node 22+ and Docker.

```sh
npm install
docker compose up -d
cp server/.env.example server/.env
npm run generate
npm run migrate -w server
npm run dev
curl localhost:8080/api/health
```

## Test it

Server tests use a real Postgres database and delete its data, so they refuse any database whose name doesn't end in `_test`.

```sh
docker compose exec db createdb -U postgres app_test
export TEST_DATABASE_URL=postgresql://postgres:postgres@localhost:5432/app_test
DATABASE_URL=$TEST_DATABASE_URL npm run migrate -w server
npm test
```

## Known limitations

- `mysql2` and `effect`, used by the Prisma CLI, are pinned to patched versions through npm `overrides`. Remove the overrides once Prisma ships the fixes.
