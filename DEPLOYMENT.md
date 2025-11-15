# Deployment Guide

Complete deployment instructions for LeadLink to production.

## Prerequisites

- GitHub account
- Railway or Render account (for backend)
- Vercel account (for frontend)
- PostgreSQL database (provided by Railway/Render or external)

## Backend Deployment (Railway)

### Option 1: Railway

1. **Create a new project on Railway:**
   - Go to [railway.app](https://railway.app)
   - Click "New Project"
   - Select "Deploy from GitHub repo"

2. **Add PostgreSQL database:**
   - Click "New" → "Database" → "PostgreSQL"
   - Railway will automatically create a database and provide connection string

3. **Configure environment variables:**
   - Go to your service settings
   - Add these variables:
     ```
     DATABASE_URL=<from PostgreSQL service>
     PORT=3001
     NODE_ENV=production
     CORS_ORIGIN=https://your-frontend-domain.vercel.app
     ```

4. **Configure build and start commands:**
   - Root Directory: `backend`
   - Build Command: `npm install && npm run build`
   - Start Command: `npm start`

5. **Run migrations:**
   - Open Railway CLI or use the web console
   - Run: `cd backend && npx prisma migrate deploy`

6. **Get your backend URL:**
   - Railway will provide a URL like: `https://your-app.railway.app`
   - Copy this URL for frontend configuration

### Option 2: Render

1. **Create a new Web Service:**
   - Go to [render.com](https://render.com)
   - Click "New" → "Web Service"
   - Connect your GitHub repository

2. **Configure the service:**
   - Name: `leadlink-backend`
   - Environment: `Node`
   - Build Command: `cd backend && npm install && npm run build`
   - Start Command: `cd backend && npm start`
   - Root Directory: `backend`

3. **Add PostgreSQL database:**
   - Click "New" → "PostgreSQL"
   - Create a new database
   - Copy the Internal Database URL

4. **Set environment variables:**
   ```
   DATABASE_URL=<Internal Database URL from step 3>
   PORT=3001
   NODE_ENV=production
   CORS_ORIGIN=https://your-frontend-domain.vercel.app
   ```

5. **Run migrations:**
   - Use Render Shell or SSH
   - Run: `cd backend && npx prisma migrate deploy`

6. **Get your backend URL:**
   - Render will provide a URL like: `https://leadlink-backend.onrender.com`

## Frontend Deployment (Vercel)

1. **Import project to Vercel:**
   - Go to [vercel.com](https://vercel.com)
   - Click "Add New" → "Project"
   - Import your GitHub repository

2. **Configure project:**
   - Framework Preset: `Next.js`
   - Root Directory: `frontend`
   - Build Command: `npm run build` (default)
   - Output Directory: `.next` (default)

3. **Set environment variables:**
   - Go to Project Settings → Environment Variables
   - Add:
     ```
     NEXT_PUBLIC_API_URL=https://your-backend-domain.railway.app
     ```
   - Or if using Render:
     ```
     NEXT_PUBLIC_API_URL=https://leadlink-backend.onrender.com
     ```

4. **Deploy:**
   - Click "Deploy"
   - Vercel will build and deploy your frontend
   - You'll get a URL like: `https://leadlink.vercel.app`

## Post-Deployment Setup

### 1. Update CORS Origin

After deploying frontend, update backend CORS_ORIGIN:
- Go to your backend service settings
- Update `CORS_ORIGIN` to your Vercel frontend URL

### 2. Configure PhantomBuster Webhooks

Update all 4 PhantomBuster agents with production webhook URLs:

1. **LinkedIn Outreach:**
   - Webhook URL: `https://your-backend-domain.railway.app/webhook/linkedin-outreach`

2. **LinkedIn Message Sender:**
   - Webhook URL: `https://your-backend-domain.railway.app/webhook/linkedin-message-sender`

3. **LinkedIn Inbox Scraper:**
   - Webhook URL: `https://your-backend-domain.railway.app/webhook/linkedin-inbox-scraper`

4. **LinkedIn Search Export:**
   - Webhook URL: `https://your-backend-domain.railway.app/webhook/linkedin-search-export`

### 3. Test Webhooks

1. Send a test payload from PhantomBuster
2. Check your backend logs for any errors
3. Verify the lead appears in your dashboard

## Database Migrations

### Running Migrations in Production

**Railway:**
```bash
railway run cd backend && npx prisma migrate deploy
```

**Render:**
- Use Render Shell
- Run: `cd backend && npx prisma migrate deploy`

**Manual:**
```bash
cd backend
DATABASE_URL="your-production-db-url" npx prisma migrate deploy
```

## Monitoring

### Backend Health Check

Test your backend is running:
```
GET https://your-backend-domain.railway.app/health
```

Should return:
```json
{
  "status": "ok",
  "timestamp": "2024-01-20T10:00:00Z"
}
```

### Frontend

Your frontend should be accessible at your Vercel URL. Check:
- Dashboard loads
- API calls work (check browser console)
- No CORS errors

## Troubleshooting

### Backend Issues

**Database connection errors:**
- Verify DATABASE_URL is correct
- Check database is accessible from your backend service
- Ensure migrations have run

**CORS errors:**
- Verify CORS_ORIGIN matches your frontend URL exactly
- Check for trailing slashes

**Webhook not receiving data:**
- Verify webhook URL is correct
- Check backend logs
- Test with curl:
  ```bash
  curl -X POST https://your-backend-domain.railway.app/webhook/linkedin-outreach \
    -H "Content-Type: application/json" \
    -d '{"profile_url":"https://www.linkedin.com/in/test/","name":"Test"}'
  ```

### Frontend Issues

**API calls failing:**
- Verify NEXT_PUBLIC_API_URL is set correctly
- Check browser console for errors
- Verify backend is accessible

**Build errors:**
- Check Vercel build logs
- Ensure all dependencies are in package.json
- Verify TypeScript compilation

## Scaling

### Database

- Railway/Render PostgreSQL can scale automatically
- For high traffic, consider upgrading database plan
- Monitor connection pool usage

### Backend

- Railway/Render auto-scales based on traffic
- Monitor response times
- Consider adding caching for dashboard metrics

### Frontend

- Vercel automatically scales
- Uses CDN for static assets
- Consider enabling ISR for dashboard page

## Security Considerations

1. **Add Authentication:**
   - Implement JWT or OAuth
   - Protect API endpoints
   - Add rate limiting

2. **Webhook Security:**
   - Add webhook signature verification
   - Use secret tokens
   - Validate source IPs

3. **Database:**
   - Use connection pooling
   - Enable SSL connections
   - Regular backups

4. **Environment Variables:**
   - Never commit .env files
   - Use secure secret management
   - Rotate credentials regularly

## Cost Estimation

**Railway:**
- Hobby plan: $5/month (includes database)
- Pro plan: $20/month (better performance)

**Render:**
- Free tier available (with limitations)
- Paid plans start at $7/month

**Vercel:**
- Hobby plan: Free
- Pro plan: $20/month

**Total estimated cost:** $0-50/month depending on usage

## Support

For issues:
1. Check logs in Railway/Render/Vercel
2. Review API documentation
3. Test endpoints with curl/Postman
4. Check database connection

