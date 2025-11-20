# Google Calendar Integration Setup Guide

This guide will help you set up Google Calendar integration with MongoDB token storage using `googleapis` OAuth2Client.

## Prerequisites

1. **Google Cloud Console Setup:**
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project or select an existing one
   - Enable the Google Calendar API
   - Create OAuth 2.0 credentials (Web application)

2. **MongoDB Setup:**
   - Create a MongoDB database (local, Atlas, or any MongoDB provider)
   - Get your MongoDB connection string

## Environment Variables

Add these to your `frontend/.env.local` file:

```env
# Google OAuth Credentials
GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_REDIRECT_URI=http://localhost:3000/api/google/auth/callback
GOOGLE_API_SCOPES=https://www.googleapis.com/auth/calendar https://www.googleapis.com/auth/calendar.events

# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/leadlink
# OR for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/leadlink?retryWrites=true&w=majority

# Optional: Custom database name (defaults to 'leadlink')
MONGODB_DB_NAME=leadlink
```

## Redirect URI Configuration

**CRITICAL:** The `GOOGLE_REDIRECT_URI` must match **exactly** with what you configure in Google Cloud Console.

### For Local Development:
```
http://localhost:3000/api/google/auth/callback
```

### For Production:
```
https://yourdomain.com/api/google/auth/callback
```

**Steps to configure in Google Cloud Console:**
1. Go to **APIs & Services** > **Credentials**
2. Click on your OAuth 2.0 Client ID
3. Under **Authorized redirect URIs**, add:
   - `http://localhost:3000/api/google/auth/callback` (for local dev)
   - `https://yourdomain.com/api/google/auth/callback` (for production)
4. Click **Save**

## Installation

1. **Install dependencies:**
   ```bash
   cd frontend
   npm install googleapis mongodb
   ```

2. **Set up MongoDB:**
   - Ensure MongoDB is running (if using local MongoDB)
   - The `google_tokens` collection will be created automatically on first use

3. **Start the development server:**
   ```bash
   npm run dev
   ```

## Testing the Integration

1. **Test OAuth URL generation:**
   ```bash
   curl http://localhost:3000/api/google/auth/url
   ```
   Should return: `{"ok":true,"url":"https://accounts.google.com/..."}`

2. **Connect Google Calendar:**
   - Navigate to `http://localhost:3000/dashboard`
   - Click "Connect Google Calendar" in the Calendar widget
   - Complete the OAuth consent flow
   - You should be redirected back to the dashboard

3. **Verify token storage:**
   - Check your MongoDB database
   - You should see a `google_tokens` collection with a document containing:
     - `userId: "default"`
     - `access_token`
     - `refresh_token`
     - `expiry_date`
     - Other token metadata

4. **Test event fetching:**
   ```bash
   curl http://localhost:3000/api/google/calendar/events
   ```
   Should return: `{"ok":true,"items":[...]}`

## Troubleshooting

### Error: `redirect_uri_mismatch`
- **Cause:** The redirect URI in `.env.local` doesn't match Google Cloud Console
- **Fix:** Ensure `GOOGLE_REDIRECT_URI` matches exactly (including `http://` vs `https://`, trailing slashes, etc.)

### Error: `401 Unauthorized`
- **Cause:** Tokens expired or invalid
- **Fix:** The system should auto-refresh tokens. If it fails, reconnect by clicking "Connect Google Calendar" again

### Error: `Missing MONGODB_URI`
- **Cause:** MongoDB connection string not configured
- **Fix:** Add `MONGODB_URI` to `.env.local`

### Error: `No tokens found`
- **Cause:** User hasn't completed OAuth flow yet
- **Fix:** Click "Connect Google Calendar" and complete the authorization

## Production Deployment

1. **Update environment variables in your hosting platform:**
   - Set `GOOGLE_REDIRECT_URI` to your production URL
   - Set `MONGODB_URI` to your production MongoDB instance
   - Ensure all other variables are set

2. **Update Google Cloud Console:**
   - Add your production redirect URI to authorized redirect URIs

3. **Test the integration:**
   - Visit your production dashboard
   - Connect Google Calendar
   - Verify events are loading

## Token Persistence

- Tokens are stored in MongoDB and persist across server restarts
- Access tokens are automatically refreshed when expired (using refresh tokens)
- If refresh fails, users will be prompted to reconnect

## Security Notes

- Never commit `.env.local` to version control
- Keep `GOOGLE_CLIENT_SECRET` secure
- Use environment variables in production (not hardcoded values)
- MongoDB connection string should be kept secure


