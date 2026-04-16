# NEXVORA — Sales & Commission Management System

A full-stack professional web application for managing electrical materials, plumbing supplies, and cosmetics sales with commission tracking.

---

## Tech Stack

- **Frontend**: React.js 18, React Router 6, Axios, Context API
- **Backend**: Node.js, Express.js, JWT, Bcrypt, Multer, Nodemailer
- **Database**: MySQL via XAMPP

---

## Folder Structure

```
nexvora/
├── backend/
│   ├── config/
│   │   ├── db.js              # MySQL connection pool
│   │   └── email.js           # Nodemailer email service
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── productController.js
│   │   ├── salesController.js
│   │   ├── commissionController.js
│   │   └── agentController.js
│   ├── middleware/
│   │   ├── auth.js            # JWT middleware + RBAC
│   │   └── upload.js          # Multer image upload
│   ├── routes/
│   │   ├── auth.js
│   │   ├── products.js
│   │   ├── sales.js
│   │   ├── commissions.js
│   │   └── agents.js
│   ├── uploads/               # Product images stored here
│   ├── server.js
│   ├── package.json
│   └── .env
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── Sidebar.js
│   │   │   └── Topbar.js
│   │   ├── context/
│   │   │   └── AuthContext.js
│   │   ├── pages/
│   │   │   ├── LoginPage.js
│   │   │   ├── RegisterPage.js
│   │   │   ├── admin/AdminDashboard.js
│   │   │   ├── owner/OwnerDashboard.js
│   │   │   └── agent/AgentDashboard.js
│   │   ├── utils/
│   │   │   ├── api.js
│   │   │   └── helpers.js
│   │   ├── App.js
│   │   ├── index.js
│   │   └── index.css
│   └── package.json
│
└── database/
    └── nexvora.sql
```

---

## Step 1 — Import Database in phpMyAdmin

1. Open your browser and go to: `http://localhost/phpmyadmin`
2. Click **"New"** in the left sidebar to create a new database
3. Name it: `nexvora_db` → click **Create**
4. Select `nexvora_db` in the left panel
5. Click the **Import** tab at the top
6. Click **Choose File** and select `database/nexvora.sql`
7. Click **Go** at the bottom to import

---

## Step 2 — Configure Backend (.env)

Edit `backend/.env`:

```env
PORT=5000

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=          # Leave blank for default XAMPP
DB_NAME=nexvora_db

JWT_SECRET=your_super_secret_key_here
JWT_EXPIRES_IN=7d

OWNER_CODE=meda1900

# Optional: Configure your Gmail SMTP for registration emails
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
SMTP_FROM=Nexvora <no-reply@nexvora.com>

FRONTEND_URL=http://localhost:3000
```

> **Gmail App Password**: Go to Google Account → Security → 2-Step Verification → App Passwords. Generate a password for "Mail". Email sending is non-fatal — registration still works if SMTP is not configured.

---

## Step 3 — Run Backend

```bash
cd backend
npm install
npm run dev     # Development (with nodemon auto-restart)
# OR
npm start       # Production
```

The API will run at: `http://localhost:5000`

---

## Step 4 — Run Frontend

```bash
cd frontend
npm install
npm start
```

The app will open at: `http://localhost:3000`

---

## Test Credentials (pre-seeded)

> **Important**: The seeded passwords use a placeholder hash. You must **register new accounts** through the UI.

### Quick Registration Guide:

| Role       | Register URL          | Requirements                      |
|------------|-----------------------|-----------------------------------|
| Shop Owner | `/register` → Owner   | Code: `meda1900`                  |
| Agent      | `/register` → Agent   | Needs Ref ID from Owner to log in |
| Admin      | Pre-created in DB     | Insert manually or update hash    |

### To create a working Admin account:

Run this in phpMyAdmin SQL tab (replaces placeholder hash with `Admin@1234`):
```sql
UPDATE users SET password = '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'
WHERE email = 'admin@nexvora.com';
```

Or simply register via the API with a bcrypt-hashed password using a one-time script.

---

## User Roles & Access

### Admin (`/admin`)
- View all users (owners + agents)
- Delete users
- View all sales system-wide

### Shop Owner (`/owner`)
- Login requires email + password + code `meda1900`
- Manage products (Add / Edit / Delete with image upload)
- View all agents and their performance
- Assign Reference IDs to agents
- Manage and mark commissions as paid
- View sales reports

### Agent (`/agent`)
- Login requires email + password + Reference ID
- Reference ID must be assigned by Owner before login works
- Record sales with product search
- View own sales history
- Track commission (pending/paid)
- Browse product catalogue

---

## Key Features

- **JWT Authentication** with role-based route protection
- **bcrypt** password hashing
- **Email notifications** on registration (via Nodemailer)
- **Image upload** for products (stored in `/backend/uploads`)
- **Auto-numbered customers** (Customer 1, 2, 3...) when name not provided
- **Real-time commission** calculation on every sale
- **Commission reset** after payment with history tracking
- **South African Rand (ZAR)** currency throughout
- **Mobile responsive** layout

---

## API Endpoints Summary

| Method | Endpoint | Access |
|--------|----------|--------|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/profile` | All logged in |
| GET/POST | `/api/products` | Owner/Admin |
| PUT/DELETE | `/api/products/:id` | Owner/Admin |
| POST | `/api/sales` | Agent |
| GET | `/api/sales/my` | Agent |
| GET | `/api/sales/all` | Owner/Admin |
| GET | `/api/sales/summary` | Owner/Admin |
| GET | `/api/commissions/my` | Agent |
| GET | `/api/commissions/all` | Owner/Admin |
| PUT | `/api/commissions/pay/:agent_id` | Owner/Admin |
| POST | `/api/agents/request` | Agent |
| GET | `/api/agents/requests` | Owner/Admin |
| POST | `/api/agents/assign-ref` | Owner/Admin |
| GET | `/api/agents/all` | Owner/Admin |
| GET | `/api/agents/users` | Admin only |

---

## Troubleshooting

**"Access denied" on login**: Check role tab selected matches your account role.

**Agent can't login**: Ensure Reference ID has been assigned by Owner.

**Email not sending**: Check SMTP credentials in `.env`. Registration still works — email is non-fatal.

**Database connection error**: Ensure XAMPP MySQL is running on port 3306. Check `DB_PASSWORD` in `.env` matches your MySQL root password (usually blank for XAMPP).

**Image not showing**: Ensure backend is running and `/uploads` folder exists in backend directory.
