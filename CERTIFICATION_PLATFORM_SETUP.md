# Certification Profile Platform - Setup Guide

## Overview
This is a professional certification showcase platform for Google AI Professional and Salesforce certifications. Users can authenticate with OAuth, add their earned certifications, and share their profiles.

## Features Implemented

### Phase 1: Foundation ✅
- **Authentication**
  - Google OAuth login/signup
  - Microsoft OAuth login/signup  
  - Email/password authentication
  - User profile creation on first signup

- **Dashboard**
  - View earned certifications
  - Add new certifications manually
  - Statistics (total certs, by issuer)
  - Share individual badges

- **Public Profile**
  - Shareable profile link
  - Display all certifications
  - Professional badge showcase
  - Copy profile URL to clipboard

### Components Created
- `BadgeCard` - Displays individual certification badges
- `CertificationLogin` - OAuth + email authentication
- `CertificationDashboard` - User hub and badge management
- `CertificationProfile` - Public profile view
- `AuthContext` - Authentication state management
- `firebaseConfig` - Firebase initialization

## Firebase Setup

### 1. Create a Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com)
2. Click "Add Project"
3. Enter your project name (e.g., "cert-platform")
4. Enable Google Analytics (optional)
5. Create the project

### 2. Enable Authentication Methods
1. In Firebase Console, go to **Authentication > Sign-in method**
2. Enable these providers:
   - Google
   - Microsoft
   - Email/Password

### 3. Set Up Firestore Database
1. Go to **Firestore Database**
2. Click "Create database"
3. Choose "Start in test mode" (for development)
4. Select your preferred region

### 4. Add Firebase Config to `.env.local`
1. In Firebase Console, go to **Project Settings > General**
2. Scroll to "Your apps" and copy the web app config
3. Update `.env.local` with these values:
   ```
   REACT_APP_FIREBASE_API_KEY=your_api_key
   REACT_APP_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   REACT_APP_FIREBASE_PROJECT_ID=your_project_id
   REACT_APP_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
   REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   REACT_APP_FIREBASE_APP_ID=your_app_id
   ```

### 5. Install Dependencies
```bash
npm install firebase
```

## Running the Application

1. **Start development server**
   ```bash
   npm start
   ```

2. **Access the platform**
   - Open http://localhost:3000
   - You'll be redirected to the certification login page

3. **Sign up**
   - Use Google, Microsoft, or email/password
   - Create your profile
   - You'll be taken to your dashboard

## Project Structure

```
src/
├── config/
│   └── firebaseConfig.js         # Firebase initialization
├── context/
│   └── AuthContext.js            # Auth state management
├── components/
│   └── Certifications/
│       ├── BadgeCard.js          # Badge display component
│       └── BadgeCard.css         # Badge styling
└── views/
    ├── CertificationLogin.js     # Login/signup page
    ├── CertificationDashboard.js # User dashboard
    └── CertificationProfile.js   # Public profile
```

## Database Schema

### Users Collection
```
users/
├── {userId}/
│   ├── uid: string
│   ├── email: string
│   ├── displayName: string
│   ├── photoURL: string
│   ├── bio: string
│   ├── company: string
│   ├── title: string
│   ├── createdAt: timestamp
│   └── certifications: array
```

### Certifications Array Structure
```
{
  id: string,
  title: string,
  issuer: "Google" | "Salesforce" | "Other",
  description: string,
  badgeImageUrl: string,
  earnedDate: timestamp,
  credentialUrl: string (optional),
  verificationStatus: string
}
```

## Routes

- `/` - Redirects to login
- `/certification-login` - Login/signup page
- `/certification-dashboard` - User dashboard (protected)
- `/certification-profile/:userId` - Public profile view

## Next Steps (Phase 2: Enhancements)

### Features to Add
- [ ] Badge gallery with browsing by issuer
- [ ] Learning paths and progress tracking
- [ ] Google Cloud API integration for auto-verification
- [ ] Salesforce API integration for auto-verification
- [ ] Community feed for new certifications
- [ ] Badge expiration dates
- [ ] Email notifications
- [ ] Search and filter certifications
- [ ] Profile editing page
- [ ] Mobile app

### Improvements
- [ ] Add image upload for custom badges
- [ ] Implement badge templates
- [ ] Add LinkedIn/Twitter share buttons
- [ ] Create badge verification system
- [ ] Add analytics dashboard
- [ ] Implement badges marketplace

## Troubleshooting

### "Cannot find module 'config/firebaseConfig'"
- Make sure all files are created in the correct paths
- Restart the dev server: `npm start`

### Firebase initialization errors
- Check that `.env.local` has correct Firebase credentials
- Restart the dev server after updating `.env.local`

### Authentication not working
- Verify OAuth providers are enabled in Firebase Console
- Check OAuth redirect URIs are configured
- For development, `http://localhost:3000` should be added

### Database errors
- Check Firestore Security Rules are set to test mode
- Verify user has permissions to write to `/users/{uid}`

## Security Notes

⚠️ **Important for Production:**
1. Update Firestore security rules (currently in test mode)
2. Configure proper OAuth consent screen
3. Add backend verification for certifications
4. Implement rate limiting
5. Enable HTTPS
6. Set up proper CORS policies
7. Add input validation and sanitization

## Support

For Firebase issues, see: https://firebase.google.com/support
For React issues, see: https://react.dev
