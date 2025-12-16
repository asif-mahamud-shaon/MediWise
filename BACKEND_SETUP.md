# Backend Setup Guide

## 🔧 Prerequisites

1. **Node.js** (v16 or higher)
2. **PostgreSQL** (v12 or higher) - [Download PostgreSQL](https://www.postgresql.org/download/)

## 📋 Step-by-Step Setup

### 1. Install PostgreSQL

If you haven't installed PostgreSQL:
- Download from: https://www.postgresql.org/download/windows/
- During installation, remember the password you set for the `postgres` user
- Default port is `5432`

### 2. Create Database

Open PostgreSQL command line (psql) or pgAdmin and run:

```sql
CREATE DATABASE mediwise;
```

Or using command line:
```bash
psql -U postgres -c "CREATE DATABASE mediwise;"
```

### 3. Configure Environment Variables

The `.env` file has been created in the `backend` folder with default values:

```
PORT=5000
NODE_ENV=development
JWT_SECRET=mediwise_secret_key_2024_please_change_in_production
JWT_EXPIRE=7d
DB_HOST=localhost
DB_PORT=5432
DB_NAME=mediwise
DB_USER=postgres
DB_PASSWORD=postgres
FORCE_SYNC=false
```

**⚠️ IMPORTANT:** Update the `DB_PASSWORD` in `.env` to match your PostgreSQL password!

### 4. Install Dependencies

```bash
cd backend
npm install
```

### 5. Start the Server

```bash
npm run dev
```

The server should start on `http://localhost:5000`

## 🔍 Troubleshooting

### Error: "Database connection failed"

**Solution:**
1. Make sure PostgreSQL is running
2. Check if the database `mediwise` exists
3. Verify the password in `.env` matches your PostgreSQL password
4. Check if PostgreSQL is listening on port 5432

### Error: "JWT_SECRET is not set"

**Solution:**
- Make sure the `.env` file exists in the `backend` folder
- Check that all required environment variables are set

### Error: "Port 5000 already in use"

**Solution:**
- Change the PORT in `.env` to a different port (e.g., 5001)
- Or stop the process using port 5000

## 🚀 Quick Start (Both Servers)

From the root directory:
```bash
npm run server_client
```

This will start both backend and frontend servers together.

## 📝 Default Admin Credentials

After first run, a default admin user is created:
- **Email:** admin@mediwise.com
- **Password:** admin123

**⚠️ Change this password in production!**

## 🏥 Complete Hospital Data Seeding

To add all hospital departments and doctors (all automatically approved):

```bash
cd backend
npm run seed-complete
```

This will:
- Create/update **40+ hospital departments** including:
  - Cardiology, Neurology, Neuro Surgery, Orthopedics, Pediatrics
  - Gynecology & Obstetrics, Dermatology, ENT, Gastroenterology
  - Urology, Oncology, Psychiatry, Diabetes & Endocrinology
  - Nephrology, General Surgery, Plastic Surgery, Chest Surgery
  - Ophthalmology, Anesthesiology, Radiology, Emergency Medicine
  - ICU, Physiotherapy, Nutrition, Pathology, and more...

- Add **100+ doctors** across all departments
- **Automatically approve all doctors**
- All doctors use password: `doctor123`

### Available Seeding Scripts

- `npm run seed-complete` - Complete hospital with all departments and doctors (recommended)
- `npm run seed-demo` - Demo data with sample doctors and patients
- `npm run seed-all-doctors` - All doctors from existing departments

### Doctor Login Credentials

All doctors created by seeding scripts use:
- **Password:** `doctor123`
- **Email:** `<doctor-name>@mediwise.com` (check console output for exact emails)

Example:
- `wadud.chowdhury@mediwise.com` / `doctor123`
- `saiful.islam@mediwise.com` / `doctor123`
- `deen.mohammad@mediwise.com` / `doctor123`


