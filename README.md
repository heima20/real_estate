# SAIMO — JavaScript Backend

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Seed the database (run ONCE)
npm run seed

# 3. Start the server
npm start
```

Open: **http://localhost:3000**
Admin: **http://localhost:3000/admin**

## Default Admin Credentials

| Email | Password |
|-------|----------|
| admin@saimo.estate | Admin@123 |

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/auth/register | — | Register |
| POST | /api/auth/login | — | Login |
| GET | /api/auth/me | User | Current user |
| GET | /api/properties | — | List properties |
| GET | /api/properties/stats | — | Stats by governorate |
| GET | /api/properties/:id | — | Single property |
| POST | /api/properties | Admin | Create |
| PUT | /api/properties/:id | Admin | Update |
| DELETE | /api/properties/:id | Admin | Delete |
| GET | /api/governorates | — | All governorates |
| POST | /api/reservations | User | Create reservation |
| GET | /api/reservations | User | My reservations |
| GET | /api/reservations/all | Admin | All reservations |
| POST | /api/inquiries | — | Submit inquiry |
| GET | /api/inquiries | Admin | All inquiries |
| GET | /api/stats | Admin | Dashboard stats |
"# real_estate" 
