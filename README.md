# Udhaar Ledger

A digital credit ledger (khata) for kirana shops. Shopkeepers record credit given and payments received, see each customer's balance automatically, and send polite WhatsApp payment reminders with a UPI link.

**Live app:** https://kirana-udhaar-ledger.vercel.app
**API:** https://kirana-ledger-api.onrender.com

> The backend runs on a free server that sleeps when unused. The first request after a break can take 30 to 60 seconds.

## The problem

Small shopkeepers give goods on credit and track it in a notebook. Notebooks get lost, totals are added by hand, and asking customers to pay is awkward. This app replaces the notebook with a safe digital record that does the calculations and makes reminders easy.

## Features

- Shopkeeper signup and login (passwords hashed, JWT authentication)
- Add, edit, search, and delete customers
- Record credit given and payments received, with date and note
- Customer page with full history and current balance
- Dashboard: total pending, top customers who owe the most, this month's collections
- WhatsApp reminder with a pre-written message and UPI payment link
- Shop profile with editable shop name and UPI ID
- Responsive layout: sidebar on laptops, bottom tabs on phones
- Each shopkeeper can only see their own data

## Screenshots

| Dashboard | Customers |
|---|---|
| ![Dashboard](screenshots/dashboard.png) | ![Customers](screenshots/customers.png) |

![Customer page](screenshots/customer-detail.png)

## Tech stack

| Part | Technology |
|---|---|
| Frontend | Next.js (App Router), React, Tailwind CSS |
| Backend | Node.js, Express |
| Database | MongoDB with Mongoose |
| Auth | bcryptjs, JSON Web Tokens |
| Hosting | Vercel (frontend), Render (backend), MongoDB Atlas (database) |

## How it works

- **Balance is calculated, not stored.** Each transaction records only "credit" or "payment" with an amount. The balance is computed with a MongoDB aggregation, so deleting a wrong entry fixes the balance automatically.
- **Data isolation.** Every query is filtered by the logged-in shopkeeper's id.
- **Protected routes.** A middleware verifies the JWT before any private API runs.
- **Reminders** are built as `wa.me` links with the message and a `upi://pay` link, so no paid API is needed.

## API overview

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/signup` | Create account |
| POST | `/api/auth/login` | Log in, returns a token |
| GET | `/api/auth/me` | Current user |
| PUT | `/api/auth/profile` | Update shop name and UPI ID |
| GET, POST | `/api/customers` | List or add customers |
| GET, PUT, DELETE | `/api/customers/:id` | View, edit, delete a customer |
| GET, POST | `/api/customers/:id/transactions` | History or add credit/payment |
| DELETE | `/api/transactions/:id` | Delete an entry |
| GET | `/api/dashboard` | Totals, top debtors, monthly collections |

All routes except signup and login need the header `Authorization: Bearer <token>`.

## Run it locally

**Requirements:** Node.js and a MongoDB database (local or Atlas).

**Backend**

```bash
cd backend
npm install
```

Create `backend/.env`:

```
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=any_long_random_string
```

```bash
npm run dev
```

**Frontend**

```bash
cd frontend
npm install
```

Create `frontend/.env.local`:

```
NEXT_PUBLIC_API_URL=http://localhost:5000
```

```bash
npm run dev
```

Open http://localhost:3000.

## Future improvements

- Offline support with a local queue that syncs when the internet returns
- Password reset
- Pagination for large customer lists
- Export a customer's history as PDF
- Token in an httpOnly cookie for stronger security

## Author

Anjali Katiyar