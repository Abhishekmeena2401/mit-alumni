# MIT Alumni Association, Indore — MERN Stack Application

A clean, beginner-friendly MERN stack website for the **MIT Alumni Association (Malwa Institute of Technology, Indore — Est. 2004)**.

## Tech Stack

- **Frontend:** React.js, Vite, JavaScript, Tailwind CSS, React Router DOM, Axios, Lucide React, React Context API
- **Backend:** Node.js, Express.js, MongoDB Atlas, Mongoose, JWT (HTTP-only cookies), bcrypt, Joi, cors, dotenv, cookie-parser
- **Images:** Static assets stored inside `client/public/assets/` (referenced via `/assets/...` paths — works on both localhost and Vercel)
- **Deployment:** Vercel (Frontend), Render (Backend), MongoDB Atlas (Database)

## Environment Variables

### Backend (`server/.env`)
- `MONGO_URI` — MongoDB Atlas connection string
- `JWT_SECRET` — strong random string
- `PORT` — `5000`
- `CLIENT_URL` — `http://localhost:5173` (or your Vercel URL in production)
- `NODE_ENV` — `development` (or `production` on Render)
- Optional (for `npm run seed:admin`): `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`

### Frontend (`client/.env` / Vercel)
- `VITE_API_URL` — `https://your-render-service.onrender.com/api` *(leave unset locally to use Vite proxy)*

## Running Locally

```bash
# Terminal 1 – Backend
cd server
npm install
npm run seed:admin   # creates initial admin account from server/.env
npm run dev

# Terminal 2 – Frontend
cd client
npm install
npm run dev
```

Open `http://localhost:5173`.

## Database Models

`User`, `Event`, `EventRegistration`, `News`, `Gallery`, `Quote`, `Contact`, `MentorshipRequest`
