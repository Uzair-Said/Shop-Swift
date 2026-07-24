# Shop Swift - Premium E-commerce Platform

![Shop Swift Banner](public/images/logo.png)

[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Firebase](https://img.shields.io/badge/firebase-%23039BE5.svg?style=for-the-badge&logo=firebase)](https://firebase.google.com/)

**Shop Swift** is a state-of-the-art e-commerce application designed for premium tech retail. It features a stunning, dynamic "Obsidian Dark" user interface, robust order management, and real-time inventory tracking, providing a seamless shopping experience from discovery to delivery.

---

## 🚀 Key Features

### 🛒 Shopping Experience
- **Premium UI/UX**: High-end "Obsidian Dark" design system with deep, sleek backgrounds, smooth micro-animations, and a cohesive modern aesthetic.
- **Dynamic Catalog**: Real-time product synchronization, ensuring stock levels and prices are always accurate.
- **Multi-Currency Support**: Real-time exchange rate integration via ExchangeRate-API for dynamic localized pricing.
- **Smart Search & Filters**: Instant search functionality (Fuse.js) and category-based filtering to help users find products quickly.
- **Interactive Product Details**: Multi-image galleries, detailed specifications, and integrated quantity selectors.

### 📦 Order & Checkout
- **Unified Checkout**: A streamlined checkout process capturing customer details with built-in validation.
- **Order Tracking**: Personalized order history for users to monitor fulfillment status (Pending, Shipped, Delivered).
- **Secure Payments**: Integrated instructions for local payment methods with manual verification workflows.

### 🛡️ Admin Control Panel
- **Analytics Dashboard**: Comprehensive data visualization using Recharts to monitor sales, revenue, and user engagement.
- **Inventory & Category Management**: Dashboard for adding, editing, tracking products and categories.
- **Drag-and-Drop Reordering**: Intuitively reorder product images and category lists using built-in drag-and-drop functionality.
- **CSV Import/Export**: Easily manage bulk data operations for both products and categories via CSV files.
- **Cloudinary Image Uploads**: Direct integration with Cloudinary for seamless media hosting.
- **Order Fulfillment**: Live feed of customer orders with the ability to update statuses and manage logistics.

---

## 🛠️ Tech Stack

- **Frontend Core**: [React.js](https://reactjs.org/) (Functional Components, Hooks)
- **Backend Core**: [Node.js](https://nodejs.org/) & [Express.js](https://expressjs.com/)
- **State Management**: React Hooks & Global Context (`UserContext`, `CartContext`, `ProductContext`, `SettingsContext`)
- **Database**: [Firebase Realtime Database](https://firebase.google.com/) (managed via Node.js Backend)
- **Media Hosting**: [Cloudinary](https://cloudinary.com/)
- **Routing**: [React Router v6](https://reactrouter.com/)
- **Data Visualization**: [Recharts](https://recharts.org/) for Admin Analytics
- **Utilities**: [React Icons](https://react-icons.github.io/react-icons/), [Papa Parse](https://www.papaparse.com/) (for CSV), [Fuse.js](https://fusejs.io/)

---

## ⚙️ Getting Started

### Prerequisites
- Node.js (v16 or higher)
- Firebase Project
- Cloudinary Account (for image uploads)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/yourusername/shop-swift.git
   ```

2. **Install frontend dependencies:**
   ```bash
   npm install
   ```

3. **Install backend dependencies:**
   ```bash
   cd backend
   npm install
   ```

4. **Environment Setup:**
   - **Backend**: Create a `.env` file in the `backend` directory and add your Firebase credentials. Place your `serviceAccountKey.json` inside the `backend` folder.
   - **Frontend**: Create a `.env` file in the root directory for any necessary frontend configurations.

5. **Run the application:**
   - **Start Backend:**
     ```bash
     cd backend
     node server.js
     ```
   - **Start Frontend:**
     ```bash
     npm start
     ```

---

## 📐 Project Structure

```text
Shop Swift/
├── backend/          # Node.js Express server handling API requests & Firebase Admin
├── public/           # Static assets
└── src/
    ├── assets/       # Global assets, images, and brand iconography
    ├── components/   # Reusable UI components (Admin, Layout, UI elements)
    ├── context/      # React Context providers (User, Cart, Product, Settings)
    ├── pages/        # Page-level components (Home, Shop, Cart, Admin, etc.)
    ├── services/     # External service integrations (API calls)
    ├── App.js        # Global state and main application wrapper
    ├── index.js      # Entry point
    └── index.css     # Global theme and design tokens
```

---

## ✨ Design Philosophy

Shop Swift is built with an **Aesthetic-Forward** approach, adopting the custom **"Obsidian Dark"** design system:
- **Depth and Contrast**: Utilizing deep slate backgrounds (`--surface-lowest`) contrasted by vibrant primary accents.
- **Glassmorphism & Shadows**: Utilizing subtle borders and soft shadows to establish visual hierarchy without clutter.
- **Micro-interactions**: Hover states and transition animations that make the app feel tactile and responsive.

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
