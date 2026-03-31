# Acts 13 Sending Church International Website

A modern church website with full database integration for contact forms, user registrations, event registrations, prayer requests, and donations.

## Features

- **Contact Form**: Visitors can send messages to the church
- **User Registration & Login**: Member registration and authentication system
- **Event Registration**: Sign up for church events
- **Prayer Requests**: Submit and manage prayer requests
- **Donations**: Process online donations with different categories
- **Admin Dashboard**: View and manage all submissions (basic API endpoints included)
- **Responsive Design**: Mobile-friendly interface
- **Modern UI**: Beautiful dark theme with gold accents

## Technology Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Security**: Helmet, CORS, Rate Limiting, Password Hashing

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (installed and running)
- npm or yarn package manager

## Installation

1. **Clone or download the project files**

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables**:
   - Copy `config.env` to `.env` (if needed)
   - Update the MongoDB connection string if necessary
   - Change the JWT secret for production

4. **Start MongoDB**:
   ```bash
   # If using MongoDB locally
   mongod
   ```

5. **Start the server**:
   ```bash
   # For development
   npm run dev
   
   # For production
   npm start
   ```

6. **Open your browser**:
   Navigate to `http://localhost:3000`

## Database Schema

### Users Collection
- User registration and authentication
- Profile information (name, email, phone, address)
- Membership status tracking

### Contacts Collection
- Contact form submissions
- Status tracking (pending, in-progress, completed)
- Priority levels

### Events & EventRegistrations Collections
- Event management
- Registration tracking
- Attendance management

### PrayerRequests Collection
- Prayer request submissions
- Categories (health, family, career, etc.)
- Anonymous/public options
- Status tracking (pending, praying, answered)

### Donations Collection
- Donation processing
- Multiple donation types (tithe, offering, missions, etc.)
- Payment method tracking
- Recurring donation support

## API Endpoints

### Public Endpoints
- `POST /api/contact` - Submit contact form
- `POST /api/register` - User registration
- `POST /api/login` - User login
- `POST /api/prayer-request` - Submit prayer request
- `POST /api/donate` - Process donation
- `GET /api/events` - Get upcoming events

### Protected Endpoints (for admin use)
- `GET /api/admin/contacts` - View all contact submissions
- `GET /api/admin/prayer-requests` - View all prayer requests
- `GET /api/admin/donations` - View all donations
- `GET /api/admin/event-registrations` - View event registrations

## Usage

### For Visitors
1. **Contact the Church**: Use the contact form in the Contact section
2. **Submit Prayer Requests**: Click "Prayer Request" button in hero section
3. **Make Donations**: Click "Donate" button to contribute
4. **Register as Member**: Click "Register" to create an account
5. **Login**: Existing members can login to access member features

### For Church Administrators
1. **View Submissions**: Access admin endpoints to view all form submissions
2. **Manage Data**: Track donations, prayer requests, and event registrations
3. **Monitor Engagement**: Analyze user engagement and participation

## Security Features

- Password hashing with bcryptjs
- JWT authentication for user sessions
- Rate limiting to prevent abuse
- CORS configuration
- Helmet for security headers
- Input validation and sanitization

## Customization

### Styling
- Edit `styles.css` to customize colors, fonts, and layout
- CSS variables are defined at the top for easy theme customization

### Forms
- Add new form fields by updating both the HTML forms and backend models
- Modify validation rules in the Mongoose schemas

### Database
- Update MongoDB connection string in `config.env`
- Add new collections by creating new Mongoose models

## Deployment

### For Production
1. Set `NODE_ENV=production` in your environment
2. Use a production MongoDB database (MongoDB Atlas recommended)
3. Configure a proper domain and SSL certificate
4. Set up a reverse proxy (nginx recommended)
5. Use environment variables for sensitive data

### Environment Variables
```
MONGODB_URI=mongodb://localhost:27017/church_website
PORT=3000
JWT_SECRET=your_secure_jwt_secret_here
JWT_EXPIRE=7d
NODE_ENV=production
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## Support

For issues or questions:
1. Check the console for error messages
2. Verify MongoDB is running
3. Ensure all dependencies are installed
4. Check network connectivity for API calls

## License

MIT License - feel free to use and modify for your church needs.
