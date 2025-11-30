# Employee Attendance System (Full Project)

This repository contains a simple Employee Attendance System with:

- Backend: Node.js + Express + MongoDB (Mongoose)
- Frontend: React (minimal demo)

## Structure
- /backend  - Express server, models, routes, seed script
- /frontend - React demo app

## Quick start (local)
1. Start MongoDB locally.
2. Backend:
   - cd backend
   - npm install
   - copy .env.example -> .env and set MONGO_URI
   - npm run seed
   - npm run dev
3. Frontend:
   - cd frontend
   - npm install
   - npm start

## Notes
This is a starter scaffold. Extend validations, UI, and features (filters, reports, CSV export, charts) as needed.
