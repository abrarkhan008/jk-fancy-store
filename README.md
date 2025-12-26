# 🏪 JK FANCY STORE - Admin Panel

A complete, mobile-responsive admin panel for JK Fancy Store with location-based attendance and camera bill scanning.

## ✨ Features

### 🔐 Authentication
- Phone number OTP login
- Firebase Authentication
- Secure session management

### 📊 Dashboard
- Real-time sales statistics
- Staff attendance overview
- Low stock alerts
- Recent bills display

### 📍 Location-Based Attendance
- GPS geofencing (staff must be within 100m of store)
- Punch-in/Punch-out tracking
- Automatic hours calculation
- Attendance history

### 📸 Camera Bill Scanning
- Capture bills with device camera
- Image compression before upload
- Store bills with images in Firebase
- View bill history with images

### 📦 Stock Management
- Add/update products
- Real-time inventory tracking
- Low stock alerts
- Category-based organization

### 👥 Staff Management (Coming Soon)
- Add/remove staff
- Assign roles and permissions
- Staff performance tracking

### 📈 Reports (Coming Soon)
- Sales reports
- Attendance reports
- Export to PDF/Excel

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ installed
- Firebase account
- Modern web browser

### Installation

1. **Clone/Download the project**
```bash
cd jk-fancy-store
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure Firebase**
   
   Create a Firebase project at https://console.firebase.google.com
   
   Then update `src/firebase/config.js` with your Firebase configuration:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

4. **Update Store Locations**
   
   Edit `src/utils/locationService.js` and update with your actual store GPS coordinates:

```javascript
const STORE_LOCATIONS = {
  store1: {
    name: "JK Fancy Store - Main",
    latitude: 12.9716,  // YOUR ACTUAL LATITUDE
    longitude: 77.5946, // YOUR ACTUAL LONGITUDE
    radius: 100 // meters
  }
};
```

5. **Start development server**
```bash
npm run dev
```

6. **Access the app**
   - Desktop: Open http://localhost:3000
   - Mobile: Open http://YOUR_IP:3000 (shown in terminal)

### Firebase Setup

#### 1. Enable Authentication
- Go to Firebase Console > Authentication
- Enable "Phone" sign-in method
- Add your domain to authorized domains

#### 2. Create Firestore Database
- Go to Firestore Database
- Create database in production mode
- Set up these collections:
  - `users` - Store staff information
  - `attendance` - Store attendance records
  - `sales` - Store bill/sales data
  - `stock` - Store inventory data

#### 3. Firestore Security Rules
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users collection
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Attendance collection
    match /attendance/{attendanceId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update: if request.auth != null && 
        resource.data.userId == request.auth.uid;
    }
    
    // Sales collection
    match /sales/{saleId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
    }
    
    // Stock collection
    match /stock/{productId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
  }
}
```

#### 4. Enable Storage
- Go to Storage
- Set up storage rules:
```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /bills/{billId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && 
        request.resource.size < 5 * 1024 * 1024; // 5MB limit
    }
  }
}
```

## 📱 Mobile Usage

### On Android/iOS:

1. Make sure your phone and computer are on the same WiFi network
2. Start the dev server: `npm run dev`
3. Note the network URL shown (e.g., http://192.168.1.5:3000)
4. Open this URL on your mobile browser
5. For best experience, "Add to Home Screen"

### Testing Location Features:
- Must allow location permission when prompted
- Make sure device GPS is enabled
- For testing, you can temporarily increase the radius in locationService.js

### Testing Camera Features:
- Must allow camera permission
- Use "Capture Bill Image" button
- Camera will open automatically on mobile devices

## 🏗️ Project Structure

```
jk-fancy-store/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── Button.jsx
│   │   ├── Card.jsx
│   │   ├── Input.jsx
│   │   ├── Navbar.jsx
│   │   ├── Sidebar.jsx
│   │   └── Table.jsx
│   │
│   ├── pages/              # Page components
│   │   ├── Login.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Attendance.jsx
│   │   ├── Billing.jsx
│   │   ├── Stock.jsx
│   │   ├── Staff.jsx
│   │   ├── Reports.jsx
│   │   └── Settings.jsx
│   │
│   ├── layouts/            # Layout components
│   │   └── AdminLayout.jsx
│   │
│   ├── firebase/           # Firebase configuration
│   │   └── config.js
│   │
│   ├── utils/              # Utility functions
│   │   ├── cameraService.js    # Camera & image handling
│   │   ├── locationService.js  # GPS & geofencing
│   │   └── helpers.js          # General utilities
│   │
│   ├── App.jsx             # Main app with routing
│   ├── main.jsx            # Entry point
│   └── index.css           # Global styles
│
├── public/                 # Static files
├── package.json
├── vite.config.js
├── tailwind.config.js
└── README.md
```

## 🎨 Customization

### Change Theme Colors
Edit `tailwind.config.js`:

```javascript
colors: {
  primary: {
    500: '#22c55e', // Change this to your color
    // ...
  }
}
```

### Add Your Logo
1. Replace the logo section in `src/components/Sidebar.jsx`
2. Add your logo image to `public/` folder
3. Update the image reference

### Modify Geofencing Radius
Edit `src/utils/locationService.js`:

```javascript
radius: 100 // Change to desired meters
```

## 📦 Building for Production

```bash
npm run build
```

This creates an optimized build in the `dist/` folder.

### Deploy to Firebase Hosting

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login to Firebase
firebase login

# Initialize Firebase Hosting
firebase init hosting

# Deploy
firebase deploy
```

## 🔧 Troubleshooting

### Camera not working?
- Check browser permissions
- Try using HTTPS (required for camera on some browsers)
- Use `npm run dev -- --host` to enable HTTPS

### Location not working?
- Enable device GPS
- Allow location permission in browser
- Check if coordinates in locationService.js are correct

### Firebase errors?
- Verify Firebase config is correct
- Check Firestore security rules
- Ensure authentication is enabled

### Build errors?
```bash
# Clear node_modules and reinstall
rm -rf node_modules
npm install
```

## 📱 PWA Support

To make this a Progressive Web App (installable on mobile):

1. Add to `public/manifest.json`
2. Add service worker
3. Update icons

## 🤝 Support

For issues or questions:
- Check console for errors
- Verify Firebase configuration
- Test on different browsers
- Contact: support@jkfancystore.com

## 📄 License

Private project for JK Fancy Store

---

**Made with ❤️ for JK Fancy Store**
