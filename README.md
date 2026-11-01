# CampusLost -- Smart Lost & Found Portal

CampusLost is a web-based lost-and-found portal designed for a college
campus. It provides a centralized place for students and authorized
campus personnel to report lost or found belongings, browse reported
items, submit claims, and support the return of recovered property.

> **Project repository:**
> [JosunJerald/CampusLost](https://github.com/JosunJerald/CampusLost)

## Project structure

``` text
CampusLost/
├── CampusLost-main/       # React + Vite frontend
│   ├── src/
│   ├── public/
│   ├── supabase/
│   │   └── migrations/
│   ├── package.json
│   └── vite.config.ts
│
├── backend/               # Java Spring Boot REST API
│   ├── src/
│   ├── pom.xml
│   ├── mvnw
│   └── mvnw.cmd
│
└── .gitignore
```

## Main capabilities

-   **Lost-item reports:** Submit details about belongings that have
    been misplaced.
-   **Found-item reports:** Record items that have been found on campus.
-   **Item browsing:** View and search reported items through the
    frontend.
-   **Claims:** Submit a claim for an item and track the claim in the
    application.
-   **Smart matching support:** The Java backend provides a
    match-scoring endpoint to evaluate potential lost-and-found matches.
-   **Custody support:** The Java backend provides custody-related API
    functionality, including token generation.
-   **Supabase integration:** The frontend uses Supabase for
    authentication and application data/storage operations.
-   **Role-oriented screens:** The frontend includes student, staff, and
    admin-facing pages.

The availability and permissions of individual workflows depend on the
Supabase project configuration and the application's role setup.

## Technology stack

  Layer                                  Technologies
  -------------------------------------- -------------------------------------------
  Frontend                               React, TypeScript, Vite
  Styling and interaction                Tailwind CSS, Framer Motion, Lucide React
  Frontend data services                 Supabase JavaScript client
  Backend                                Java, Spring Boot
  Build tools                            npm, Maven
  Database and authentication services   Supabase

## Prerequisites

Install the following before running the project:

-   Node.js and npm
-   A JDK compatible with the Java version configured in
    `backend/pom.xml`
-   Apache Maven
-   Access to a Supabase project configured for this application

The repository includes `mvnw` and `mvnw.cmd`, but the Maven Wrapper
configuration directory is not currently included. Use an installed
Maven command (`mvn`) unless the wrapper configuration is added.

## Configuration

### 1. Frontend environment variables

In the `CampusLost-main` directory, create a local file named
`.env.local`:

``` env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_or_publishable_key
```

Use the project URL and the client-side anon/publishable key from your
own Supabase project. Do not put a Supabase service-role key or database
password in frontend variables.

`.env.local` is intentionally excluded from Git. Do not commit
credentials or secrets.

### 2. Supabase setup

The frontend expects a Supabase project with the required
authentication, database tables, policies, and storage configuration.

SQL migration files included in the repository are located in:

``` text
CampusLost-main/supabase/migrations/
```

Review and apply the migrations to the intended Supabase project in the
correct order. Confirm that the project's tables, Row Level Security
policies, and storage resources match the application before using it.

### 3. Backend configuration

The Spring Boot application is configured to use port `8080`.

The current `application.properties` excludes Spring Boot JDBC and JPA
auto-configuration. The Supabase PostgreSQL settings in that file are
therefore not an active direct database connection in the current
configuration. The frontend communicates with Supabase for its
application data, while the Java service provides the custody and
matching API functionality.

Do not add database passwords, API secrets, or other credentials to
tracked configuration files.

## Run locally

Open two terminal windows from the repository root.

### Terminal 1 -- Start the Java backend

``` powershell
cd backend
mvn spring-boot:run
```

The backend should start at:

``` text
http://localhost:8080
```

A health endpoint is available at:

``` text
http://localhost:8080/api/custody/health
```

### Terminal 2 -- Start the frontend

``` powershell
cd CampusLost-main
npm install
npm run dev
```

On Windows PowerShell, if script execution policy prevents `npm` from
running, use:

``` powershell
npm.cmd install
npm.cmd run dev
```

Open the local URL printed by Vite in the terminal. The Vite
configuration may specify a project-specific port.

## Backend API endpoints

The Java backend includes the following custody API endpoints:

  -------------------------------------------------------------------------------
  Method                  Endpoint                        Purpose
  ----------------------- ------------------------------- -----------------------
  GET                     `/api/custody/health`           Backend health check

  POST                    `/api/custody/generate-token`   Generate a custody
                                                          token

  POST                    `/api/custody/match-score`      Calculate a potential
                                                          match score
  -------------------------------------------------------------------------------

Request and response fields should be checked in
`backend/src/main/java/com/campuslost/backend/controller/CustodyController.java`
and the related service classes.

## Build the frontend

From the frontend directory:

``` powershell
npm run build
```

On Windows PowerShell, use `npm.cmd run build` if required. Vite writes
the production build to the `dist` directory.

## Security notes

-   Keep `.env.local` and all credential files out of Git.
-   Never expose Supabase service-role keys or database passwords in
    browser code.
-   Configure Supabase Row Level Security policies carefully for the
    intended user roles.
-   Review staff and administrator authorization before using the
    application with real campus users.
-   Use HTTPS and secure deployment environment variables when
    deploying.

## Current project notes

-   The frontend and backend are maintained in separate directories in
    this repository.
-   The frontend uses Supabase client configuration through
    `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
-   The Java backend exposes custody and smart-match functionality on
    port `8080`.
-   Local development requires the frontend environment variables and a
    correctly configured Supabase project.
-   The included Maven wrapper scripts currently lack their
    `.mvn/wrapper` configuration files; installed Maven is the supported
    way to start the backend with this repository as currently
    committed.

## Contributing

1.  Create a branch for your changes.
2.  Keep credentials and local environment files out of commits.
3.  Test the frontend build and the backend before opening a pull
    request.
4.  Describe any Supabase schema or policy changes clearly.

------------------------------------------------------------------------

**CampusLost -- Smart Lost & Found Portal**
