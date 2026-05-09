# MediWise - Database Data Summary

## 📊 Database Data Verification

এই document এ দেখানো হয়েছে যে database এ কি কি data আছে এবং কিভাবে verify করবেন।

---

## ✅ Expected Data in Database

### 👥 Patients (8 Total)
সব patients এর password: `patient123`

1. Rashid Ahmed - `rashid.ahmed@example.com`
2. Sultana Begum - `sultana.begum@example.com`
3. Mohammad Ali - `mohammad.ali@example.com`
4. Nusrat Jahan - `nusrat.jahan@example.com`
5. Kamal Hossain - `kamal.hossain@example.com`
6. Fatema Khatun - `fatema.khatun@example.com`
7. Iqbal Hossain - `iqbal.hossain@example.com`
8. Rokeya Begum - `rokeya.begum@example.com`

**Script:** `backend/seed-demo-data.js` (patients section)

---

### 👨‍⚕️ Doctors (98 Total)
সব doctors এর password: `doctor123`

**All 98 doctors are automatically approved** ✅

**Departments Distribution:**
- Cardiology: 6 doctors
- Neurology: 4 doctors
- Neuro Surgery: 3 doctors
- Orthopedics Surgery: 4 doctors
- Paediatrics: 4 doctors
- Gynecology & Obstetrics: 3 doctors
- Dermatology: 4 doctors
- ENT: 3 doctors
- Gastroenterology: 2 doctors
- Medicine & Liver Specialist: 1 doctor
- Diabetes & Endocrinology: 3 doctors
- Oncology: 3 doctors
- Urology: 3 doctors
- Psychiatry: 3 doctors
- General & Laparoscopic Surgery: 3 doctors
- Medicine: 4 doctors
- Nephrology & Medicine: 3 doctors
- Chest Surgery: 2 doctors
- Medicine Allergy Asthma & Chest: 2 doctors
- General & Plastic Surgeon: 2 doctors
- Physiotherapy: 2 doctors
- Nutrition & Dietitian: 2 doctors
- Pathology: 2 doctors
- Haematology: 2 doctors
- Oral & Maxillofacial Surgery: 2 doctors
- Paediatric Surgery: 2 doctors
- Vascular Surgery: 2 doctors
- Rheumatology: 2 doctors
- Communicable Disease and Public Health: 2 doctors
- Family Physician: 2 doctors
- Ophthalmology: 3 doctors
- Anesthesiology: 2 doctors
- Radiology: 2 doctors
- Emergency Medicine: 2 doctors
- Intensive Care Unit (ICU): 2 doctors
- Burn & Plastic Surgery: 2 doctors
- Cardiac Surgery: 2 doctors

**Script:** `backend/seed-complete-hospital.js`

---

### 🏥 Departments (44 Total)

1. Cardiology
2. Neurology
3. Neuro Surgery
4. Orthopedics
5. Orthopedics Surgery
6. Pediatrics
7. Paediatrics
8. Paediatric Surgery
9. Dermatology
10. Dermatology (Skin & VD)
11. General Medicine
12. Medicine
13. ENT
14. Gastroenterology
15. Medicine & Gastroenterology
16. Medicine & Liver Specialist
17. Gynecology & Obstetrics
18. Gyane & Obstetrician
19. Urology
20. Oncology
21. Psychiatry
22. Diabetes & Endocrinology
23. Nephrology
24. Nephrology & Medicine
25. General & Laparoscopic Surgery
26. General & Plastic Surgeon
27. Chest Surgery
28. Medicine Allergy Asthma & Chest
29. Vascular Surgery
30. Rheumatology
31. Haematology
32. Pathology
33. Physiotherapy
34. Nutrition & Dietitian
35. Oral & Maxillofacial Surgery
36. Family Physician
37. Communicable Disease and Public Health
38. Ophthalmology
39. Anesthesiology
40. Radiology
41. Emergency Medicine
42. Intensive Care Unit (ICU)
43. Burn & Plastic Surgery
44. Cardiac Surgery

**Script:** `backend/seed-complete-hospital.js`

---

### 👤 Admin (1 Total)

- **Email:** `admin@mediwise.com`
- **Password:** `admin123`

**Created by:** `backend/server.js` (default admin user)

---

## 🔍 How to Verify Data in Database

### Method 1: Using Verification Script (Recommended)

```bash
cd backend
npm run verify-data
```

এই script দেখাবে:
- Total users, patients, doctors, departments
- সব patients এর list
- সব doctors এর list (first 20)
- সব departments এর list
- Expected vs Actual comparison

### Method 2: Using Check Database Script

```bash
cd backend
npm run check-db
```

এই script দেখাবে:
- Database connection status
- Recent users
- Recent doctors
- Doctors by status (pending/approved/rejected)
- All departments
- Database tables

### Method 3: Using Database Query

PostgreSQL এ directly query করতে পারেন:

```sql
-- Count patients
SELECT COUNT(*) FROM users WHERE role = 'patient';

-- Count doctors
SELECT COUNT(*) FROM doctors;

-- Count approved doctors
SELECT COUNT(*) FROM doctors WHERE status = 'approved';

-- Count departments
SELECT COUNT(*) FROM departments;

-- List all patients
SELECT name, email, phone, address FROM users WHERE role = 'patient';

-- List all doctors with status
SELECT u.name, u.email, d.specialization, d.status, dept.name as department
FROM doctors d
JOIN users u ON d."userId" = u.id
JOIN departments dept ON d."departmentId" = dept.id
ORDER BY d.status, u.name;
```

---

## 📝 Seeding Scripts

### Add Demo Patients Only
```bash
cd backend
npm run seed-demo
```
এই script 8 patients add করবে।

### Add All Doctors and Departments
```bash
cd backend
npm run seed-complete
```
এই script:
- 44 departments add করবে
- 98 doctors add করবে
- সব doctors automatically approve করবে

### Add All Doctors (Alternative)
```bash
cd backend
npm run seed-all-doctors
```
এই script existing departments এ doctors add করবে।

---

## ✅ Verification Checklist

Database এ data আছে কিনা check করতে:

- [ ] **Patients:** 8 patients আছে
- [ ] **Doctors:** 98 doctors আছে
- [ ] **Doctors Status:** সব 98 doctors approved আছে
- [ ] **Departments:** 44 departments আছে
- [ ] **Admin:** 1 admin user আছে

---

## 🚨 Common Issues

### Issue 1: No Patients Found
**Solution:**
```bash
cd backend
npm run seed-demo
```

### Issue 2: No Doctors Found
**Solution:**
```bash
cd backend
npm run seed-complete
```

### Issue 3: Doctors Not Approved
**Solution:**
`seed-complete-hospital.js` script automatically সব doctors approve করে। যদি manually approve করতে চান:
```bash
cd backend
npm run seed-complete
```

### Issue 4: Missing Departments
**Solution:**
```bash
cd backend
npm run seed-complete
```

---

## 📊 Data Summary Table

| Data Type | Expected | Script | Status |
|-----------|----------|--------|--------|
| Patients | 8 | `seed-demo-data.js` | ✅ |
| Doctors | 98 | `seed-complete-hospital.js` | ✅ |
| Approved Doctors | 98 | `seed-complete-hospital.js` | ✅ |
| Departments | 44 | `seed-complete-hospital.js` | ✅ |
| Admin | 1 | `server.js` | ✅ |

---

## 🔗 Related Files

- **Patient Credentials:** [PATIENT_CREDENTIALS.md](./PATIENT_CREDENTIALS.md)
- **Doctor Credentials:** [DOCTOR_CREDENTIALS.md](./DOCTOR_CREDENTIALS.md)
- **Backend Setup:** [BACKEND_SETUP.md](./BACKEND_SETUP.md)
- **Verification Script:** `backend/verify-data.js`
- **Check Database Script:** `backend/check-database.js`

---

## 💡 Quick Commands

```bash
# Verify all data
cd backend && npm run verify-data

# Add all data (departments + doctors + patients)
cd backend && npm run seed-complete
cd backend && npm run seed-demo

# Check database connection and tables
cd backend && npm run check-db
```

---

**Note:** সব data seeding scripts run করার পর database এ সব expected data থাকবে। Verification script run করে confirm করতে পারেন।





