# graphql-message-api

A GraphQL API that takes a chat message, pulls out the `@mentions`,
`(emoticons)` and links it contains, and resolves each link to its page title.

```graphql
mutation {
  parseMessage(message: "hey @johnny (smile) check https://example.com") {
    id
    message
    mentions
    emoticons
    links { url title }
  }
}
```

```json
{
  "id": 2,
  "message": "hey @johnny (smile) check https://example.com",
  "mentions": ["johnny"],
  "emoticons": ["smile"],
  "links": [{ "url": "https://example.com", "title": "Example Domain" }]
}
```

## Running it

Requires Node 18+.

```bash
npm install
npm run dev      # ts-node, restarts via nodemon
```

Open <http://localhost:5005> for the interactive explorer, or POST to
`/graphql` directly. `npm run build && npm start` compiles to `dist/` and runs
the compiled output. `PORT` overrides the default 5005.

## Schema

| Operation | Type | Returns |
|---|---|---|
| `getAllMessages` | Query | Every message parsed so far |
| `parseMessage(message: String)` | Mutation | The parsed message |

A `Message` is `{ id, message, mentions, emoticons, links }`, where `links` is a
list of `{ url, title }`.

Parsed messages accumulate in an in-memory array (`src/Schema/data.ts`) seeded
with one sample, so `getAllMessages` reflects what the current process has seen.
There is no database — restarting resets it.

## How the parsing works

Three independent regex passes in `src/utils`, each returning `null` rather than
throwing when there is nothing to find:

- **Mentions** — `@` followed by alphanumerics, allowing single interior dots,
  so `@first.last` is one mention and a trailing sentence period is not.
- **Emoticons** — any parenthesised run up to 15 characters. The cap is what
  separates `(smile)` from ordinary parenthesised prose, which is dropped.
- **Links** — matched with or without a scheme and with or without `www`.

Link titles are fetched concurrently with `Promise.all` via `metadata-scraper`.
A URL that cannot be reached keeps its entry with a `null` title instead of
failing the whole mutation.

## Layout

```
src/index.ts               Express + graphql-http handler, Ruru explorer
src/Schema/index.ts        Root query and mutation assembly
src/Schema/TypeDefs/       GraphQL object types (Message, Link)
src/Schema/Queries/        getAllMessages resolver
src/Schema/Mutations/      parseMessage resolver
src/Schema/data.ts         In-memory store and the IData interface
src/utils/index.ts         Mention, emoticon, URL and page-title helpers
```

## Stack

TypeScript · Express · graphql-http · GraphQL 16 · Ruru · metadata-scraper
