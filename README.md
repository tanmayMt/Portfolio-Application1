# Portfolio — client + server

## Install

```bash
cd client && npm install
cd server && npm install
```

Or from the project root:

```bash
npm install --prefix client
npm install --prefix server
```

## Run frontend (client)

```bash
cd client
npm start
```

- Site: http://localhost:3000
- Admin: http://localhost:3000/admin
- Default password: `admin123` (set `REACT_APP_ADMIN_PASSWORD` in `client/.env`)

Portfolio content is persisted on the server at `GET /content` (public read) and `PUT /content` (admin auth). The admin CMS at `/admin` supports drafts in browser localStorage until you **Publish**. Admin can manage profile, projects, technologies, experience, education, social links, and navigation.

## Run backend (server)

Express API: contact form (Nodemailer), admin OTP auth, and portfolio content JSON (`server/data/portfolio-content.json`).

```bash
cd server
cp .env.example .env
npm run server
```

Server: http://localhost:9004

Copy `server/.env.example` to `server/.env` and set Gmail App Password vars. Set `CLIENT_URL` to your frontend URL (e.g. `https://portfolio-application1.vercel.app` or `http://localhost:3000`).

**Vercel:** add environment variable `REACT_APP_API_URL` = your deployed server URL (e.g. `https://your-app.onrender.com`), then redeploy.

Admin login requires password + email OTP (sent to `ADMIN_OTP_EMAIL`, default `tanmoy587d@gmail.com`). Set `ADMIN_PASSWORD` in `server/.env`.

## Project structure

```
Portfolio-Application1/
├── client/          React frontend (Create React App)
├── server/          Express API (contact, admin auth, content)
└── README.md
```
