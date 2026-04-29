# BDAdmission — Undergraduate Admission Portal

Full-stack web app for HSC graduates in Bangladesh to find university admission info,
deadlines, career guidance, and question banks.

---

## Tech Stack

| Layer    | Technology                        |
|----------|-----------------------------------|
| Frontend | React 18, React Router v6, Axios  |
| Backend  | Node.js, Express                  |
| Database | PostgreSQL                        |
| Auth     | JWT + bcrypt                      |

---

## Project Structure

```
bd-admission/
├── public/                   # Static HTML
├── src/
│   ├── components/
│   │   ├── Header.jsx        # Sticky responsive header
│   │   ├── Header.css
│   │   ├── Footer.jsx        # Footer with links
│   │   └── Footer.css
│   ├── pages/
│   │   ├── Home.jsx          # Landing page
│   │   ├── NoticeBoard.jsx   # Deadlines & notices
│   │   ├── Universities.jsx  # University listings
│   │   ├── Career.jsx        # Career guidance
│   │   └── QuestionBank.jsx  # Past questions
│   ├── api/
│   │   ├── config.js         # Axios base instance
│   │   └── services.js       # All API call functions
│   ├── styles/
│   │   └── global.css        # CSS variables & resets
│   ├── App.jsx               # Router + layout
│   └── index.js              # Entry point
│
└── server/
    ├── routes/
    │   ├── notices.js
    │   ├── universities.js
    │   ├── careers.js
    │   ├── questions.js
    │   ├── applications.js
    │   └── auth.js
    ├── db/
    │   ├── index.js          # PostgreSQL pool
    │   └── migrate.js        # Creates all tables
    ├── index.js              # Express server
    ├── .env.example          # Environment variable template
    └── package.json
```

---

## Local Setup

### 1. PostgreSQL — Create Database

```bash
psql -U postgres
CREATE DATABASE bd_admission;
\q
```

### 2. Backend Setup

```bash
cd server
npm install

# Copy env file and fill in your values
cp .env.example .env
# Edit .env: set DB_PASSWORD and JWT_SECRET

# Run migrations (creates all tables)
node db/migrate.js

# Start the server (port 5000)
npm run dev
```

### 3. Frontend Setup

```bash
# From the root bd-admission/ folder
npm install
npm start
# Opens on http://localhost:3000
```

---

## API Endpoints

| Method | Endpoint                    | Description              |
|--------|-----------------------------|--------------------------|
| GET    | /api/notices                | All active notices       |
| GET    | /api/notices/:id            | Single notice            |
| POST   | /api/notices                | Create notice (admin)    |
| GET    | /api/universities           | All universities         |
| GET    | /api/universities/search?q= | Search universities      |
| GET    | /api/universities/:id       | University + windows     |
| GET    | /api/careers                | All career entries       |
| GET    | /api/questions?subject=&year=| Filtered questions      |
| POST   | /api/applications           | Submit application       |
| GET    | /api/applications/:id/status| Check status             |
| POST   | /api/auth/register          | Register user            |
| POST   | /api/auth/login             | Login & get token        |

---

## Adding New Pages

1. Create `src/pages/YourPage.jsx`
2. Add a route in `src/App.jsx`:
   ```jsx
   <Route path="/your-path" element={<YourPage />} />
   ```
3. Add a link in `src/components/Header.jsx` navLinks array

---

## Deployment (Future)

- **Frontend**: Vercel or Netlify — set `REACT_APP_API_URL` to your live API URL
- **Backend**: Railway, Render, or VPS — set `DATABASE_URL` to your hosted PostgreSQL
- **Database**: Supabase (free PostgreSQL hosting) or Railway PostgreSQL

---

## Next Steps to Build

- [ ] Home page — hero, deadline countdown, latest notices
- [ ] Notice Board — filterable notices list
- [ ] Universities — search + filter + detail pages
- [ ] Career page — career cards by subject
- [ ] Question Bank — filter by subject/year, practice mode
- [ ] Admin dashboard — manage notices & universities
- [ ] User auth — register/login UI
