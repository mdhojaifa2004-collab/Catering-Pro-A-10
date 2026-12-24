<!-- date -->
<!-- 25/12/2026-->

# 🍽️ CaterPro – Catering Service Management Platform

**CaterPro** is a full-stack catering service management platform designed to connect customers with catering managers. It allows customers to explore catering packages, book events, track booking progress, and make secure payments. Catering managers can manage their services and bookings, while administrators manage the entire platform.

## 🌐 Live Website

🔗 **Live Demo:** [Visit CaterPro](YOUR_LIVE_WEBSITE_URL)

## 📸 Project Overview

CaterPro provides three separate dashboard experiences:

- **Admin Dashboard:** Manage users, managers, packages, categories, bookings, and transactions.
- **Manager Dashboard:** Manage catering packages, menus, customer bookings, and event progress.
- **Customer Dashboard:** Browse packages, book catering services, track events, and manage payments.

## ✨ Features

### 👤 Customer Features
- Secure registration and login.
- Google authentication.
- Browse all available catering packages.
- Search, filter, and sort packages.
- View detailed package information and menus.
- Book catering services with event details.
- View booking history and booking status.
- Cancel pending bookings.
- Track event progress.
- Complete payment after event completion.
- View payment history.
- Update personal profile.
- Get assistance from CaterPro AI Assistant.

### 🍽️ Catering Manager Features
- Manager dashboard with business overview.
- Create, update, and delete catering packages.
- Manage package menus and food items.
- View incoming booking requests.
- Accept or reject booking requests.
- Manage confirmed bookings.
- Update event progress.
- View completed bookings.
- Monitor revenue and payment history.
- Update business profile.

### 🛡️ Admin Features
- Admin dashboard with platform analytics.
- Manage customers and catering managers.
- Manage user roles and account status.
- Approve and manage catering managers.
- Manage catering packages.
- Manage package categories.
- Monitor all customer bookings.
- Monitor payment transactions.
- View platform statistics and revenue.
- Control platform activities.

### 🤖 CaterPro AI Assistant
- AI-powered catering chatbot.
- Available for guests and authenticated users.
- Supports Bangla, Banglish, and English.
- Recommends catering packages using platform data.
- Helps customers understand menus and pricing.
- Answers booking and payment-related questions.
- Provides streaming AI responses.

### 💳 Payment System
- SSLCommerz payment integration.
- Server-side payment calculation.
- Payment available after event completion.
- Secure transaction verification.
- Duplicate payment protection.
- Payment status tracking.
- Customer payment history.

## 🔄 Booking Workflow

1. Customer explores available catering packages.
2. Customer selects a package and submits booking details.
3. Manager receives the booking request.
4. Manager accepts or rejects the request.
5. Accepted bookings move to Confirmed.
6. Manager updates the event progress:
   - Preparation
   - In Progress
   - Completed
7. Customer can complete payment after the booking is marked Completed.
8. The backend verifies the transaction and updates the payment status.

## 🧮 Booking Price Calculation

CaterPro calculates booking prices on the server using the package price per person and the number of guests.

**Formula:**

`Total Price = Package Price Per Person × Number of Guests`

Example:

- Price per person: ৳500
- Number of guests: 100
- Total booking amount: ৳50,000

The backend calculates the final amount to prevent unauthorized price manipulation.

## 🛠️ Technology Stack

### Frontend
- Next.js
- React
- TypeScript
- Tailwind CSS
- Better Auth Client

### Backend
- Node.js
- Express.js
- MongoDB
- Better Auth
- JWT Verification
- MongoDB Aggregation

### Third-Party Integrations
- Google Authentication
- SSLCommerz Payment Gateway
- ImgBB Image Hosting
- Google Gemini AI

## 📂 Project Structure

```text
CaterPro/
│
├── catering-pro/                 # Frontend Application
│   ├── app/
│   ├── components/
│   ├── lib/
│   ├── public/
│   ├── package.json
│   └── README.md
│
└── catering-pro-server/          # Backend Application
    ├── scripts/
    ├── index.js
    ├── package.json
    └── .env.example
```

## ⚙️ Installation and Setup

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- MongoDB
- Git

### 1. Clone the Frontend Repository

```bash
git clone YOUR_CLIENT_REPOSITORY_URL
cd catering-pro
npm install
```

### 2. Clone the Backend Repository

Open another terminal:

```bash
git clone YOUR_SERVER_REPOSITORY_URL
cd catering-pro-server
npm install
```

### 3. Configure Environment Variables

Create the frontend environment file using `.env.example`:

```text
.env.local
```

Create the backend environment file using `.env.example`:

```text
.env
```

Configure your required environment variables, including:

- MongoDB connection URI
- Better Auth secret and URL
- Google OAuth credentials
- Frontend and backend URLs
- CORS origins
- SSLCommerz credentials
- ImgBB API key
- Gemini API key and model

**Important:** Never upload `.env` or expose API keys, database credentials, or payment gateway secrets on GitHub.

### 4. Start the Backend Server

```bash
npm run dev
```

### 5. Start the Frontend Application

```bash
npm run dev
```

Open your browser:

```text
http://localhost:3000
```

## 🔐 Security and Authorization

CaterPro uses role-based access control to protect platform resources.

- Secure user authentication.
- Protected API endpoints.
- Admin, Manager, and Customer role permissions.
- Server-side authorization checks.
- Booking and package ownership validation.
- Server-side booking price calculation.
- Payment gateway response verification.
- Environment-based secret management.

## 📊 Assignment Challenges

### Challenge 1: Advanced Search System
Package search, filtering, sorting, and pagination.

### Challenge 2: JWT Authentication and RBAC
Better Auth JWT integration, server-side token verification, and role-based authorization.

### Challenge 3: MongoDB Aggregation
Database aggregation for platform analytics, booking statistics, and revenue reporting.

## 📱 Responsive Design

CaterPro provides a responsive interface designed for:

- Desktop devices
- Tablets
- Mobile devices

## 👨‍💻 Developer

**Name:** Sami Hasan (Hojaifa)

**Role:** Full-Stack Web Developer

- **GitHub:** https://github.com/mdhojaifa2004-collab
- **LinkedIn:** https://www.linkedin.com/in/sami-hasan-hojaifa-020360367/

## 📌 Project Information

- **Project Name:** CaterPro
- **Project Type:** Catering Service Management Platform
- **Architecture:** Full-Stack Web Application
- **Frontend:** Next.js
- **Backend:** Express.js
- **Database:** MongoDB
- **Authentication:** Better Auth
- **Payment Gateway:** SSLCommerz
- **AI Integration:** Google Gemini

## 📄 License

This project was developed for educational and portfolio purposes.

---

<p align="center">
  <strong>🍽️ CaterPro – Making Every Event Special.</strong>
</p>



