# TecnoServ

A simple application poc for opening, tracking, and cancelling service orders

## Requirements

- Node.js `24.13.0`.
- Docker with Docker Compose v2.
- [`requirements.txt`](requirements.txt).

## Run locally

Run these steps from the repository root.

1. Create `.env` from `.env.example`. Set `MYSQL_PASSWORD`, `MYSQL_ROOT_PASSWORD`, and `DEMO_PASSWORD` (at least 12 characters). Use the same MySQL password in `DATABASE_URL`, URL-encoding any special characters.

2. Install dependencies.

    ```sh
    npm ci
    ```

    Installs the versions pinned in the npm lockfile.

3. Start MySQL.

    ```sh
    docker compose up -d --wait mysql
    ```

    Starts the database and waits for its health check.

4. Apply migrations.

    ```sh
    npm run db:migrate
    ```

    Creates the database tables.

5. Generate Prisma Client.

    ```sh
    npm run db:generate
    ```

    Generates the typed database client used by the API and seed.

6. Load demo data.

    ```sh
    npm run seed
    ```

    Adds the demo accounts, customer, device, and service orders.

7. Start.

    ```sh
    npm run dev
    ```

    Builds and serves the app with file watching.

Open at http://localhost:3000 or http://localhost:3000/docs (swagger).
Choose **Criar conta** to register a customer and track your own orders. Staff can sign in as `atendente@tecnoserv.example` or `admin@tecnoserv.example` using `DEMO_PASSWORD` (`.env`).

## Checks

1. Lint.

    ```sh
    npm run lint
    ```

    Checks the TypeScript and React code with ESLint.

2. Check TypeScript types.

    ```sh
    npm run typecheck
    ```

    Checks both workspaces.

3. Run unit tests.

    ```sh
    npm test
    ```

    Runs the backend Jest suite.

4. Measure test coverage.

    ```sh
    npm run coverage
    ```

    Runs Jest and generates a coverage report.

5. Build the application.

    ```sh
    npm run build
    ```

    Generates Prisma Client and compiles both workspaces.

## Architecture

```mermaid
%%{init: {"theme":"base","themeVariables":{"primaryColor":"#1f2937","primaryTextColor":"#f9fafb","primaryBorderColor":"#a78bfa","lineColor":"#7c879c","textColor":"#f9fafb","edgeLabelBackground":"#1f2937","tertiaryColor":"#111827"}}}%%
flowchart LR
    Web["Customer and staff UI · React"] -->|HTTP / JSON| API["API · NestJS"]
    Admin["Admin console · Swagger"] -->|HTTP / JSON| API
    API --> Prisma["Prisma"]
    Prisma --> DB[("MySQL")]
    linkStyle default stroke:#7c879c,stroke-width:2px;
```

## Data model

```mermaid
%%{init: {"theme":"base","themeVariables":{"primaryColor":"#1f2937","primaryTextColor":"#f9fafb","primaryBorderColor":"#a78bfa","lineColor":"#7c879c","textColor":"#f9fafb","edgeLabelBackground":"#1f2937","tertiaryColor":"#111827","mainBkg":"#1f2937","nodeBorder":"#a78bfa","relationLabelBackground":"#1f2937","relationLabelColor":"#f9fafb","attributeBackgroundColorOdd":"#1f2937","attributeBackgroundColorEven":"#111827"}}}%%
erDiagram
    USER ||--o{ SESSION : owns
    USER o|--o| CUSTOMER : links
    USER ||--o{ SERVICE_ORDER : opens
    USER ||--o{ ORDER_STATUS_HISTORY : records
    USER ||--o{ AUDIT_EVENT : performs
    CUSTOMER ||--o{ DEVICE : owns
    DEVICE ||--o{ SERVICE_ORDER : receives
    SERVICE_ORDER ||--o{ ORDER_STATUS_HISTORY : tracks
```

## Audited cancellation

```mermaid
%%{init: {"theme":"base","themeVariables":{"primaryColor":"#1f2937","primaryTextColor":"#f9fafb","primaryBorderColor":"#a78bfa","lineColor":"#cbd5e1","textColor":"#f9fafb","edgeLabelBackground":"#1f2937","tertiaryColor":"#111827","actorBkg":"#1f2937","actorBorder":"#a78bfa","actorTextColor":"#f9fafb","actorLineColor":"#a78bfa","signalColor":"#cbd5e1","signalTextColor":"#f9fafb","labelBoxBkgColor":"#1f2937","labelBoxBorderColor":"#a78bfa","labelTextColor":"#f9fafb","noteBkgColor":"#1f2937","noteTextColor":"#f9fafb","noteBorderColor":"#a78bfa"},"sequence":{"mirrorActors":false}}}%%
sequenceDiagram
    participant Admin as Administrator
    participant Swagger as Swagger UI
    participant API as NestJS
    participant DB as MySQL
    rect rgb(31, 41, 55)
        Admin->>Swagger: Enter order version and reason
        Swagger->>API: PATCH /orders/:id/cancel
        Note over API: Verify session, origin, CSRF, and role
        API->>DB: Save cancellation, history, and audit event
        DB-->>API: Commit one transaction
        API-->>Swagger: 200 OK with the cancelled order
    end
```
