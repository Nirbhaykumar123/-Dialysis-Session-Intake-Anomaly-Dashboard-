# Dialysis Session Intake & Anomaly Dashboard

A production-quality full-stack application for tracking dialysis sessions and detecting clinical anomalies in real-time.

## 🧠 Tech Stack

- **Backend:** Node.js, Express, TypeScript, MongoDB (Mongoose)
- **Frontend:** React, TypeScript, Tailwind CSS, Lucide icons
- **Testing:** Jest (Backend), Vitest + React Testing Library (Frontend)
- **Communication:** Axios, React Hot Toast

## 🎯 Clinical Assumptions & Thresholds

1. **Interdialytic Weight Gain (>5% of dry weight)**
   - *Rationale:* Based on clinical guidelines, weight gain >5% of dry weight is associated with increased mortality risk and intradialytic complications.
   - *Threshold:* Configurable in `server/src/config/constants.ts` (default: 5.0%).

2. **Post-dialysis Systolic BP (>140 mmHg)**
   - *Rationale:* Based on KDOQI guidelines, post-dialysis BP >140 mmHg is associated with adverse outcomes.
   - *Threshold:* Configurable in `server/src/config/constants.ts` (default: 140 mmHg).

3. **Session Duration (<3 hours or >5 hours)**
   - *Rationale:* Standard dialysis sessions are 3-5 hours; deviations may indicate technical issues or clinical instability.
   - *Threshold:* Configurable in `server/src/config/constants.ts` (min: 180m, max: 300m).

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- MongoDB (Running locally or via Docker)

### Installation

1. **Clone the repository**
2. **Setup Environment Variables**
   - Create `.env` in `server/`:
     ```env
     PORT=5000
     MONGODB_URI=mongodb://localhost:27017/dialysis_db
     NODE_ENV=development
     ```
   - Create `.env` in `client/`:
     ```env
     VITE_API_URL=http://localhost:5000/api
     ```

3. **Install Dependencies**
   ```bash
   # Root directory
   cd server && npm install
   cd ../client && npm install
   ```

4. **Seed Database**
   ```bash
   cd server && npm run seed
   ```

5. **Start Development Servers**
   ```bash
   # Terminal 1 (Backend)
   cd server && npm run dev
   
   # Terminal 2 (Frontend)
   cd client && npm run dev
   ```

## 📖 API Documentation

### Patients
- `GET /api/patients` - List all patients
- `POST /api/patients` - Register new patient
- `GET /api/patients/schedule/today` - Get today's dialysis schedule with anomaly check
- `GET /api/patients/:id` - Get patient details

### Sessions
- `POST /api/sessions` - Schedule a new session
- `PATCH /api/sessions/:id/start` - Set session to 'In Progress'
- `PATCH /api/sessions/:id/notes` - Update nurse notes
- `PATCH /api/sessions/:id` - Update vitals and complete session (triggers anomaly check)
- `GET /api/sessions/:id` - Get session details and anomalies

## 🧪 Testing
- **Backend:** `cd server && npm test`
- **Frontend:** `cd client && npm test`

## 🏗️ Architecture
The project follows a modular structure:
- **Models:** Mongoose schemas with TypeScript interfaces.
- **Routes:** Express routers with validation middleware.
- **Services:** Reusable clinical logic (e.g., AnomalyDetectionService).
- **Components:** Reusable React components with Tailwind styling.
- **Custom Hooks:** Clean API integration.