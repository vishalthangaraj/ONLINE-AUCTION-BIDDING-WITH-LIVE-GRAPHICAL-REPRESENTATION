# Sign-In Page Mini Project

A beautiful, responsive sign-in page built with HTML, CSS, and JavaScript. Features modern UI design, form validation, and interactive elements.

## 🚀 Features

- **Complete User Flow**: Sign-up → Sign-in → Dashboard
- **Modern UI Design**: Clean, professional interface with gradient backgrounds
- **Responsive Layout**: Works perfectly on desktop, tablet, and mobile devices
- **Form Validation**: Real-time email and password validation
- **Interactive Elements**: Hover effects, animations, and loading states
- **Accessibility**: Keyboard navigation and proper form labels
- **Google Authentication**: Simulated Google sign-up and sign-in buttons
- **Success Notifications**: Animated success messages
- **User Data Storage**: Stores user information in localStorage
- **User Dashboard**: Complete dashboard showing user info and statistics
- **Session Management**: Automatic login/logout functionality
- **Data Export**: Export user data as JSON
- **Multi-User Support**: View all registered users
- **Password Strength**: Real-time password strength indicator
- **Account Security**: Email uniqueness validation

## 📁 Project Structure

```
signin-mini-project/
├── index.html          # Sign-in page
├── styles.css          # Shared styles for all pages
├── script.js           # Sign-in page JavaScript
├── signup.html         # Sign-up page
├── signup.js           # Sign-up page JavaScript
├── dashboard.html      # User dashboard page
├── dashboard.css       # Dashboard styles
├── dashboard.js        # Dashboard functionality
├── package.json         # Project dependencies
└── README.md           # This file
```

## 🛠️ How to Run

### Method 1: Using Node.js (Recommended)

1. **Install Node.js** (if not already installed):
   - Download from [nodejs.org](https://nodejs.org/)
   - Or install via package manager

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npm start
   ```
   This will open your browser automatically at `http://localhost:3000`

### Method 2: Using Python (Alternative)

If you have Python installed:

```bash
# Python 3
python -m http.server 3000

# Python 2
python -m SimpleHTTPServer 3000
```

Then open your browser and go to `http://localhost:3000`

### Method 3: Direct File Opening

Simply double-click on `index.html` to open it directly in your browser. However, some features might not work due to CORS restrictions.

## 🎨 Features Overview

### Sign-Up Page
- **Complete Registration Form**: Full name, email, password, confirm password, phone
- **Real-time Validation**: Email uniqueness, password strength, form validation
- **Password Strength Indicator**: Visual feedback on password strength
- **Terms Agreement**: Required checkbox for terms and conditions
- **Account Creation**: Stores new user data in localStorage

### Sign-In Page
- **Authentication**: Validates against registered users
- **Form Validation**: Real-time email and password validation
- **Interactive Elements**: Hover effects, animations, and loading states
- **User Storage**: Automatically stores user information after sign-in
- **Session Management**: Remembers login status across page refreshes

### User Dashboard
- **User Profile**: Display current user information and statistics
- **Account Details**: Shows user ID, email, creation date, and last login
- **All Users View**: Table showing all registered users
- **Quick Actions**: Refresh data, export data, and clear all data
- **Real-time Updates**: Auto-refreshes data every 30 seconds

### Data Storage
- **localStorage**: Stores user data locally in the browser
- **Session Management**: Tracks login status and user sessions
- **Data Persistence**: User data persists across browser sessions
- **Export Functionality**: Export all user data as JSON file

### Responsive Design
- **Mobile-First**: Optimized for mobile devices
- **Flexible Layout**: Adapts to different screen sizes
- **Touch-Friendly**: Large touch targets for mobile users

## 🔧 Customization

### Changing Colors
Edit the CSS variables in `styles.css`:
```css
:root {
  --primary-color: #667eea;
  --secondary-color: #764ba2;
  --error-color: #e74c3c;
  --success-color: #10b981;
}
```

### Adding New Fields
1. Add HTML structure in `index.html`
2. Add corresponding CSS in `styles.css`
3. Add validation logic in `script.js`

### Modifying Validation Rules
Edit the validation functions in `script.js`:
```javascript
function validatePassword(password) {
    // Add your custom validation rules here
    return password.length >= 8; // Example: minimum 8 characters
}
```

## 🌐 Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge
- Mobile browsers (iOS Safari, Chrome Mobile)

## 📱 Mobile Responsiveness

The design is fully responsive and includes:
- Flexible grid layout
- Touch-friendly buttons
- Optimized typography
- Mobile-specific styling

## 🚀 Future Enhancements

Potential improvements you could add:
- Backend integration for real authentication
- Password strength indicator
- Social media login options
- Remember me functionality
- Forgot password flow
- User registration page

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🤝 Contributing

Feel free to fork this project and submit pull requests for any improvements!

---

**Happy Coding! 🎉**
