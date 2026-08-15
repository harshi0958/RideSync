# RideSync - Local Setup

This version keeps the original simple RideShare UI and adds RideSync branding plus booking confirmation, PDF download and optional email delivery.

## 1. Environment files

Create `server/.env`:

```env
MONGO=YOUR_MONGODB_CONNECTION_STRING
ORIGIN=http://localhost:5173
JWT_SECRET=YOUR_LONG_RANDOM_SECRET
ACCESS_TOKEN_EXPIRY=1d

# Optional email/PDF delivery
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-gmail-app-password
EMAIL_FROM=RideSync <your-email@gmail.com>
```

Create `client/.env`:

```env
VITE_REACT_API_URI=http://localhost:8080/api
```

Do not commit `.env` files to GitHub.

## 2. Install and run

Terminal 1:

```bash
cd server
npm install
npm start
```

Expected:

```text
Connected to backend on PORT: 8080
Database connected
```

Terminal 2:

```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173`.

## 3. Booking feature

Click Book Ride on a ride. A confirmed booking is saved, a booking ID is generated, a PDF can be downloaded, and if SMTP is configured the passenger receives the PDF by email and the driver receives a new-booking email.
