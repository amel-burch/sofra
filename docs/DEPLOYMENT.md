# Deployment (Railway)

One Railway project with two services: **MySQL** and the **app** (built from the `Dockerfile`: Apache + PHP 8.4,
frontend and backend on the same address, so no CORS). Secrets are only in the Railway variables.

1. [railway.com](https://railway.com) → Login with GitHub (`amel-burch`) → **New Project** → **Deploy MySQL**.
2. In the same project: **Create** → **GitHub Repo** → `amel-burch/sofra`. In **Settings → Source** choose the branch.
3. App service → **Variables** → Raw Editor:
   ```
   DB_HOST=${{MySQL.MYSQLHOST}}
   DB_PORT=${{MySQL.MYSQLPORT}}
   DB_USER=${{MySQL.MYSQLUSER}}
   DB_PASSWORD=${{MySQL.MYSQLPASSWORD}}
   DB_NAME=sofra
   JWT_SECRET=<output of: openssl rand -hex 32>
   PORT=8080
   ```
   Without a `JWT_SECRET` of at least 32 characters the container refuses to start.
4. Import the database: MySQL service → **Settings → Networking** → add **Public Access**, then with the host, port and
   password from `MYSQL_PUBLIC_URL`:
   ```bash
   mysql -h <host> -P <port> -u root -p < database/sofra.sql
   ```
   Remove Public Access afterwards. The same import resets the data (**it deletes everything that was there**).
5. App service → **Settings → Networking** → **Generate Domain** → port `8080`.

## Checklist
- [ ] `https://<domain>/` opens the app, login works for every test account
- [ ] World kitchen finds "burek" (the external API works on the server)
- [ ] `https://<domain>/backend/public/v1/docs/` - the server URL starts with `https://`
- [ ] `https://<domain>/backend/logs/info.log` answers `403`

Log files live inside the container, so every new deployment starts with empty logs.
