# 🚀 QUICK START GUIDE - JK FANCY STORE

## Step-by-Step Setup (10 minutes)

### STEP 1: Install Node.js ⚡
If you don't have Node.js installed:
1. Go to https://nodejs.org
2. Download LTS version (18+)
3. Install it
4. Verify: Open terminal and type `node --version`

### STEP 2: Setup Project 📁

```bash
# Navigate to project folder
cd jk-fancy-store

# Install all dependencies (this will take 2-3 minutes)
npm install
```

### STEP 3: Setup Firebase 🔥

1. **Create Firebase Project**
   - Go to https://console.firebase.google.com
   - Click "Add Project"
   - Name it "JK Fancy Store"
   - Disable Google Analytics (optional)
   - Click "Create Project"

2. **Get Firebase Config**
   - In Firebase Console, click the gear icon → Project Settings
   - Scroll down to "Your apps"
   - Click the web icon (</>) to add a web app
   - Name it "JK Fancy Store Web"
   - Copy the firebaseConfig object

3. **Add Config to Project**
   - Open `src/firebase/config.js`
   - Replace the firebaseConfig with your copied config
   - Save the file

4. **Enable Phone Authentication**
   - In Firebase Console, go to Authentication
   - Click "Get Started"
   - Click "Sign-in method" tab
   - Enable "Phone" provider
   - Save

5. **Create Firestore Database**
   - In Firebase Console, go to Firestore Database
   - Click "Create database"
   - Choose "Start in production mode"
   - Select your location
   - Click "Enable"

6. **Setup Storage**
   - In Firebase Console, go to Storage
   - Click "Get Started"
   - Choose "Start in production mode"
   - Click "Done"

### STEP 4: Configure Store Location 📍

Open `src/utils/locationService.js` and update GPS coordinates:

**How to get your store's GPS coordinates:**
1. Open Google Maps
2. Right-click on your store location
3. Click the coordinates (they'll be copied)
4. Paste them in the file

```javascript
const STORE_LOCATIONS = {
  store1: {
    name: "JK Fancy Store - Main",
    latitude: 12.9716,  // ← Change this
    longitude: 77.5946, // ← Change this
    radius: 100
  }
};
```

### STEP 5: Run the App 🎯

```bash
# Start development server
npm run dev
```

You'll see output like:
```
  VITE v5.0.8  ready in 500 ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: http://192.168.1.5:3000/
```

### STEP 6: Access on Mobile 📱

1. **Make sure phone and computer are on same WiFi**
2. **On your phone's browser, open the Network URL** (e.g., http://192.168.1.5:3000)
3. **Allow location and camera permissions**
4. **For best experience:** 
   - Android: Chrome menu → "Add to Home Screen"
   - iOS: Safari share button → "Add to Home Screen"

### STEP 7: Test Login 🔐

1. Open the app (desktop or mobile)
2. Enter your 10-digit phone number
3. Click "Send OTP"
4. Enter the 6-digit code you receive
5. Click "Verify OTP"
6. You're in! 🎉

## Common Issues & Solutions 🔧

### "Firebase not configured"
✅ Make sure you updated `src/firebase/config.js` with your Firebase config

### Camera not working
✅ Allow camera permission when prompted
✅ Use Chrome browser (best support)

### Location not working
✅ Allow location permission
✅ Enable GPS on your device
✅ Make sure coordinates in locationService.js are correct

### Can't receive OTP
✅ Check Firebase Console → Authentication → Phone
✅ Make sure phone number is valid
✅ Try a different phone number

### "npm install" errors
✅ Delete `node_modules` folder
✅ Run `npm install` again
✅ Make sure Node.js version is 18+

## 🎨 Customize Your App

### Change App Name
Edit `index.html`, line 14:
```html
<title>Your Store Name - Admin Panel</title>
```

### Change Logo
Edit `src/components/Sidebar.jsx`, find the logo section (around line 43)

### Change Theme Color
Edit `tailwind.config.js`:
```javascript
primary: {
  500: '#22c55e', // Your color here
}
```

## 📊 What Each Page Does

1. **Dashboard** - Overview of sales, attendance, stock alerts
2. **Attendance** - Mark attendance with GPS verification
3. **Billing** - Create bills with camera scanning
4. **Stock** - Manage inventory
5. **Staff** - Manage staff (coming soon)
6. **Reports** - View reports (coming soon)
7. **Settings** - App settings (coming soon)

## 🎯 Next Steps

1. ✅ **Add test data** in Firestore to see how everything works
2. ✅ **Invite your staff** - Share the URL with them
3. ✅ **Test attendance** - Go to your store and test punch-in
4. ✅ **Test billing** - Create a test bill with camera
5. ✅ **Check dashboard** - See all data update in real-time

## 📞 Need Help?

If you're stuck:
1. Check the main README.md for detailed troubleshooting
2. Check browser console for errors (F12 key)
3. Verify all Firebase services are enabled
4. Make sure all dependencies installed correctly

---

**🎉 Congratulations! Your admin panel is ready!**

Now go ahead and:
- Mark your first attendance ✓
- Create your first bill ✓
- Add products to stock ✓

Happy managing! 🚀
