# MedCare — Medical Appointment Booking App

A complete, responsive medical clinic appointment booking application built with **React**, **React Router (Data Mode)**, **Zustand**, **Axios**, **React Hook Form**, **Tailwind CSS**, and **json-server**.

Developed for **ITI Menofya | DotNet Belts T25/26 | React Project | Medical App**.

---

## ✨ Features

### Core Requirements
- **Home Page (`/`)**: Hero banner with quick controlled search, live clinic stats from the API, browse-by-specialty cards, and top-rated doctors preview.
- **Doctors Directory (`/doctors`)**: Fetches doctors via **Axios** with controlled **debounced search** (`useDebounce` + `/` keyboard focus shortcut), specialty filtering, sorting (rating, fee, experience, name), favorites-only toggle, pagination, and Loading / Error / Empty states.
- **Doctor Details (`/doctors/:id`)**: Dynamic route displaying full biography, credentials, branch location, languages, working days, clickable sample time slots (jump straight to pre-filled booking), favorite toggle, and a **Quick Pre-Visit Question** uncontrolled input example using `useRef`.
- **Book Appointment (`/book`)**: Built with **React Hook Form** and full validation (required fields, email/phone regex, future-date validation, interactive time slot picker, optional notes counter). Supports query-param pre-selection (`?doctorId=...&slot=...`) and one-click autofill from the Zustand patient profile.
- **My Appointments — Full CRUD (`/appointments`)**:
  - **Create**: Book a new visit (`POST /appointments`).
  - **Read**: Fetch and filter appointments by status tab and search query (`GET /appointments`).
  - **Update**: Edit / reschedule an appointment via modal using React Hook Form, or mark a visit completed (`PUT /appointments/:id`).
  - **Delete**: Cancel / delete an appointment with a confirmation modal (`DELETE /appointments/:id`).
- **Profile & Settings (`/profile`)**: Edit patient defaults (React Hook Form → persisted Zustand store), switch Dark / Light mode, manage favorite doctors, and test a **Quick Callback** uncontrolled input example using `useRef`.
- **404 Not Found (`*`)**: Friendly fallback page with navigation back to Home and Doctors.

### Bonus Features Implemented
- Dark / Light theme toggle (persisted with Zustand)
- Favorite doctors list with persistence & quick filter
- Debounced doctor search (`useDebounce` hook)
- Client-side pagination and multi-option sorting
- Route-level lazy loading (`React.lazy` + `Suspense`)
- Shimmer skeleton loaders, smooth transitions, and toast notifications (`sonner`)
- Environment-based API URL configuration (`.env.example`)
- Graceful initials avatar fallback when external doctor photos are unavailable offline

---

## 🛠 Tech Stack

- **UI Framework**: React 19 + Vite 6
- **Routing**: React Router DOM 7 (`createBrowserRouter` Data Mode)
- **State Management**: Zustand 5 (with `persist` middleware)
- **Forms & Validation**: React Hook Form 7
- **HTTP Client**: Axios
- **Styling**: Tailwind CSS 4 + `lucide-react` icons
- **Notifications**: Sonner
- **Mock REST API**: `json-server` (`db.json`)

---

## 📁 Project Structure

```text
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── AppointmentCard.jsx
│   │   ├── ConfirmModal.jsx
│   │   ├── DoctorAvatar.jsx
│   │   ├── DoctorCard.jsx
│   │   ├── Footer.jsx
│   │   ├── Navbar.jsx
│   │   ├── RescheduleModal.jsx
│   │   └── StateViews.jsx
│   ├── hooks/
│   │   └── useDebounce.js
│   ├── layouts/
│   │   └── MainLayout.jsx
│   ├── pages/
│   │   ├── AppointmentsPage.jsx
│   │   ├── BookAppointmentPage.jsx
│   │   ├── DoctorDetailsPage.jsx
│   │   ├── DoctorsPage.jsx
│   │   ├── HomePage.jsx
│   │   ├── NotFoundPage.jsx
│   │   └── ProfilePage.jsx
│   ├── routes/
│   │   └── router.jsx
│   ├── services/
│   │   └── api.js
│   ├── stores/
│   │   └── useAppStore.js
│   ├── utils/
│   │   └── formatters.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env.example
├── db.json
├── eslint.config.js
├── index.html
├── package.json
└── vite.config.js
```

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment (Optional)
Copy `.env.example` to `.env` if you want to customize the API URL:
```env
VITE_API_URL=http://localhost:3001
```
By default, the app connects to `http://localhost:3001`.

### 3. Run the API Server and Frontend

**Option A — Run both together (recommended):**
```bash
npm run dev:all
```

**Option B — Run in two separate terminals:**
```bash
# Terminal 1: Start json-server mock REST API
npm run server

# Terminal 2: Start Vite React dev server
npm run dev
```

Open the app at: **http://localhost:5173**  
Mock API endpoints at: **http://localhost:3001/doctors** and **http://localhost:3001/appointments**

---

## 🔌 REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/doctors` | Fetch all doctors |
| `GET` | `/doctors/:id` | Fetch single doctor details |
| `GET` | `/appointments` | Fetch all appointments |
| `POST` | `/appointments` | Create a new appointment |
| `PUT` | `/appointments/:id` | Update / reschedule an appointment |
| `DELETE` | `/appointments/:id` | Cancel / delete an appointment |

---

## 📦 Available Scripts

| Script | Command | Purpose |
| :--- | :--- | :--- |
| `npm run dev` | `vite` | Start the Vite dev server |
| `npm run server` | `json-server db.json --port 3001` | Start the local REST API |
| `npm run dev:all` | `concurrently ...` | Run API + frontend together |
| `npm run build` | `vite build` | Build production bundle into `dist/` |
| `npm run preview` | `vite preview` | Preview the production build locally |
| `npm run lint` | `eslint .` | Check code quality with ESLint |

---

## 🌐 Notes on Deployment

The React frontend can be deployed directly to **Vercel**, **Netlify**, **Cloudflare Pages**, or **GitHub Pages**.  
Because `json-server` runs locally, update `VITE_API_URL` in your hosting provider's environment variables to point to a hosted REST API (such as Retool, Supabase, Firebase, or a hosted JSON server) for full online persistence.

---

## 🔮 Screenshots & Live Demo

- **Live Demo URL**: _Add your Vercel / Netlify link here_
- **GitHub Repository**: _Add your GitHub repo link here_
- **Screenshots**: _Add screenshots of Home, Doctors, Doctor Details, Booking Form, My Appointments, and Profile here_
