# 🍽️ CaterPro – Catering Service Management Platform

CaterPro is a full-stack catering service management platform that connects customers with catering managers. Customers can explore catering packages, book events, track booking progress, and make secure payments. Catering managers can manage packages and bookings, while administrators manage the entire platform.

## 🌐 Live Application

- **Live Website:** https://cater-pro-indol.vercel.app
- **Backend API:** https://cater-pro-server-ten.vercel.app

## 📂 GitHub Repositories

- **Frontend:** https://github.com/sami-1368/cater-pro
- **Backend:** https://github.com/sami-1368/cater-pro-server

## 📸 Project Overview

CaterPro provides three role-based dashboard experiences:

- **Admin Dashboard:** Manage users, managers, customers, packages, categories, bookings, and transactions.
- **Manager Dashboard:** Manage catering packages, menus, customer bookings, and event progress.
- **Customer Dashboard:** Explore packages, book catering services, track events, and manage payments.

## ✨ Features

### 👤 Customer Features

- Secure registration and login.
- Google authentication.
- Browse available catering packages.
- Search, filter, and sort packages.
- View package details and menus.
- Book catering services with event information.
- View booking history and status.
- Cancel pending bookings.
- Track event progress.
- Pay after event completion.
- View payment history.
- Update personal profile.
- Get assistance from CaterPro AI Assistant.

### 🍽️ Catering Manager Features

- Manager dashboard and business overview.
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

- Admin dashboard and platform analytics.
- Manage customers and catering managers.
- Manage user roles and account status.
- Approve and manage catering managers.
- Manage catering packages.
- Manage package categories.
- Monitor customer bookings.
- Monitor payment transactions.
- View platform statistics and revenue.
- Manage platform activities.

### 🤖 CaterPro AI Assistant

- AI-powered catering chatbot.
- Guest and authenticated-user support.
- Bangla, Banglish, and English communication.
- Package recommendations using platform data.
- Menu and pricing assistance.
- Booking and payment-related answers.
- Streaming AI responses.

### 💳 Payment System

- SSLCommerz payment gateway integration.
- Server-side booking price calculation.
- Payment availability after event completion.
- Server-side transaction verification.
- Duplicate payment protection.
- Payment status tracking.
- Customer payment history.

## 🔄 Booking Workflow

1. Customer explores available catering packages.
2. Customer selects a package and submits booking details.
3. Manager receives the booking request.
4. Manager accepts or rejects the request.
5. Accepted bookings move to **Confirmed**.
6. Manager updates event progress:
   - Preparation
   - In Progress
   - Completed
7. Customer can pay after the booking is marked Completed.
8. Backend verifies the transaction and updates payment status.

## 🧮 Booking Price Calculation

CaterPro calculates booking prices on the server using the package price per person and the number of guests.

**Formula:**

`Total Price = Price Per Person × Number of Guests`

**Example:**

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

- Google OAuth
- SSLCommerz
- ImgBB
- Google Gemini AI

## 📂 Project Structure

The frontend and backend are maintained in separate repositories.

**Frontend Repository**

```text
cater-pro/
├── app/
├── components/
├── lib/
├── public/
├── tests/
├── package.json
└── README.md
```

**Backend Repository**

```text
cater-pro-server/
├── scripts/
├── tests/
├── index.js
├── auth-security.js
├── deployment-config.js
├── package.json
├── .env.example
└── README.md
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
git clone https://github.com/sami-1368/cater-pro.git
cd cater-pro
npm install
```

### 2. Clone the Backend Repository

Open another terminal:

```bash
git clone https://github.com/sami-1368/cater-pro-server.git
cd cater-pro-server
npm install
```

### 3. Configure Environment Variables

**Frontend**

Create `.env.local` using the frontend environment example, if provided.

For local development, configure the appropriate values, including:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
BETTER_AUTH_URL=http://localhost:3000
```

**Backend**

Create `.env` using `.env.example`.

Configure the required environment variables for:

- MongoDB connection
- Better Auth
- Frontend and backend URLs
- CORS origins
- Google OAuth
- SSLCommerz
- ImgBB
- Google Gemini AI

Use the actual variable names documented in the respective repository's `.env.example`.

**Security Notice:** Never upload `.env`, `.env.local`, API keys, database credentials, OAuth secrets, or payment gateway credentials to GitHub.

### 4. Start the Backend

Use the development command configured in the backend `package.json`.

```bash
npm run dev
```

### 5. Start the Frontend

Open another terminal inside the frontend project:

```bash
npm run dev
```

Open your browser:

```text
http://localhost:3000
```

## 🚀 Deployment

CaterPro is deployed using Vercel.

| Application | Production URL |
|---|---|
| Frontend | https://cater-pro-indol.vercel.app |
| Backend | https://cater-pro-server-ten.vercel.app |

Production environment variables must be configured in the respective Vercel project settings.

Never expose private environment variables in frontend code or public repositories.

## 🔐 Security and Authorization

CaterPro uses authentication and role-based authorization to protect platform resources.

- Better Auth authentication.
- JWT signature and claims verification.
- Protected API endpoints.
- Admin, Manager, and Customer role permissions.
- Server-side authorization checks.
- Booking and package ownership validation.
- Server-side booking price calculation.
- Payment gateway response verification.
- Duplicate payment protection.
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

## 🧪 Testing

Run the available project tests from the respective repository.

**Frontend:**

```bash
npm test
```

**Backend:**

```bash
npm test
```

Additional checks can be run using the scripts configured in each repository's `package.json`.

## 👨‍💻 Developer

**Name:** Sami Hasan (Hojaifa)

**Role:** Full-Stack Web Developer

- **GitHub:** https://github.com/mdhojaifa2004-collab
- **LinkedIn:** https://www.linkedin.com/in/sami-hasan-hojaifa-020360367/

## 📌 Project Information

| Property | Details |
|---|---|
| Project Name | CaterPro |
| Project Type | Catering Service Management Platform |
| Architecture | Full-Stack Web Application |
| Frontend | Next.js |
| Backend | Express.js |
| Database | MongoDB |
| Authentication | Better Auth |
| Payment Gateway | SSLCommerz |
| AI Integration | Google Gemini |
| Deployment | Vercel |

## 📄 License

This project was developed for educational and portfolio purposes.

---

<p align="center">
  <strong>🍽️ CaterPro – Making Every Event Special.</strong>
</p>