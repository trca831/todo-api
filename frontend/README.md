# Soccer Team Organizer — React frontend

A React (Vite) frontend for the Spring Boot `TeamController`.

- **Left:** create a team, with every team listed below as a card. Each card shows the coach, an X/11 capacity bar, and the roster with height and experience. From the card you can add or remove players, edit the team, or delete it.
- **Right:** all players, with search and filters. You can add, edit and delete players from here.
- **Reports** button (top right): the height report for one team, and the experience balance across all teams.

## Run it

```bash
npm install
npm run dev:mock   # works with no backend (fake in-browser data), handy for trying the UI
npm run dev        # talks to Spring Boot at http://localhost:8080
```

Open http://localhost:5173.

To point at a different API, copy `.env.example` to `.env` and set `VITE_API_URL`.

## Backend changes needed (see `backend-additions/`)

| File | Why |
|---|---|
| `CorsConfig.java` | Without it the browser blocks calls from :5173 to :8080. |
| `PlayerStore.java` | `Players.load()` is read-only; this holds a mutable copy so players can be added, edited and deleted. |
| `TeamController.java` | Your controller plus `POST/PUT/DELETE /players`, `PUT/DELETE /teams` and a duplicate team name check. Read the assumptions comment at the top: it expects a `Player` constructor and setters, and `Team.setTeamName` / `setCoachName`. |

Also add this to `application.properties` so your error messages (e.g. "A team cannot exceed 11 players") reach the UI:

```properties
server.error.include-message=always
```

## Endpoints used

| UI action | Method & path | Exists already? |
|---|---|---|
| List players | `GET /players` | ✅ |
| Add / edit / delete player | `POST` / `PUT` / `DELETE /players` | ➕ new |
| List / create teams | `GET` / `POST /teams` | ✅ |
| Edit / delete team | `PUT` / `DELETE /teams` | ➕ new |
| Add / remove player on team | `POST` / `DELETE /teams/players` | ✅ |
| Height report | `GET /teams/height-report?teamName=` | ✅ |
| Balance report | `GET /teams/balance-report` | ✅ |

## Later: PostgreSQL and AWS

- **PostgreSQL:** make `Player` and `Team` JPA `@Entity` classes (`Team` gets `@OneToMany` players), replace `PlayerStore` and the `teams` list with `JpaRepository` interfaces, and add `spring-boot-starter-data-jpa` plus the `postgresql` driver. The React app doesn't change.
- **AWS:** a common setup is RDS for Postgres, Elastic Beanstalk or ECS for the Spring Boot jar, and S3 + CloudFront or Amplify Hosting for `npm run build` output (`dist/`). Set `VITE_API_URL` to the API's public URL at build time and add the frontend's domain to `CorsConfig`.
