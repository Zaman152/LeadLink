# Instantly.ai Integration Setup Guide

## ✅ What's Been Implemented

### API Routes (Next.js App Router)
- `/app/api/instantly/campaigns/route.ts` - Fetch campaigns list
- `/app/api/instantly/analytics/overview/route.ts` - Campaign overview metrics
- `/app/api/instantly/analytics/daily/route.ts` - Daily analytics for charts
- `/app/api/instantly/analytics/steps/route.ts` - Step-by-step analytics

### Pages
- `/app/campaigns/analytics/page.tsx` - Full analytics dashboard with dark theme

## 🔧 Configuration

### Environment Variables

Create `frontend/.env.local`:

```env
INSTANTLY_API_KEY=YTliM2U0YmYtZDQ1YS00ZGI2LWExOWMtZTE5NzIxMmVmMmEyOnhrcFNNelRtS1FUaw==
INSTANTLY_API_BASE_URL=https://api.instantly.ai
```

**Important:** After adding/changing `.env.local`, you MUST restart your Next.js dev server!

```bash
# Stop the server (Ctrl+C)
# Then restart
cd frontend
npm run dev
```

## 🚀 Testing

### 1. Test API Routes Directly

Open your browser and test these URLs (while dev server is running):

- `http://localhost:3000/api/instantly/campaigns`
- `http://localhost:3000/api/instantly/analytics/overview?campaign_id=YOUR_CAMPAIGN_ID&start_date=2024-01-01&end_date=2024-12-31`

You should see JSON data or an error message.

### 2. Test the Analytics Page

1. Start your Next.js dev server: `cd frontend && npm run dev`
2. Navigate to: `http://localhost:3000/campaigns/analytics`
3. Check browser console (F12) for debug logs
4. Check terminal for server-side logs

## 🐛 Troubleshooting

### Issue: ERR_CONNECTION_REFUSED

**Possible causes:**
1. **Dev server not running** - Make sure `npm run dev` is running
2. **Wrong port** - Check if server is on port 3000 (default) or another port
3. **API route not found** - Verify the route file exists at correct path

**Solution:**
```bash
# Check if server is running
# Look for: "Ready on http://localhost:3000"

# If not running, start it:
cd frontend
npm run dev
```

### Issue: 404 Not Found on API Routes

**Check:**
1. File structure is correct:
   ```
   frontend/app/api/instantly/campaigns/route.ts
   ```
2. File exports `GET` function correctly
3. Restart dev server after creating new routes

### Issue: API Returns Empty Array or No Data

**Check:**
1. API key is correct in `.env.local`
2. Campaigns exist in your Instantly.ai account
3. Check browser console for error messages
4. Check terminal for server-side error logs

### Issue: CORS Errors

Next.js API routes don't have CORS issues when called from the same domain. If you see CORS errors:
- Make sure you're using relative paths (`/api/instantly/...`) not absolute URLs
- Don't use `http://localhost:3000/api/...` from the frontend

## 📝 API Route Structure

All API routes use Next.js App Router format:

```typescript
// app/api/instantly/campaigns/route.ts
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  // Your code here
  return NextResponse.json(data);
}
```

## 🔍 Debugging Tips

1. **Check Browser Console** - Look for fetch errors and API responses
2. **Check Terminal** - Server-side logs show API calls and errors
3. **Test API Routes Directly** - Use browser or Postman to test routes
4. **Check Network Tab** - See actual HTTP requests and responses

## 📊 Analytics Page Features

- ✅ Campaign selector dropdown
- ✅ Status badges (Active/Paused)
- ✅ Date range selector (4 weeks, 1 month, 3 months)
- ✅ Metrics cards (Sent, Open Rate, Click Rate, Opportunities, Conversions)
- ✅ Area chart with multiple data series
- ✅ Step analytics table
- ✅ Dark theme UI
- ✅ Loading states
- ✅ Error handling

## 🎯 Next Steps

1. Ensure `.env.local` is configured
2. Restart dev server
3. Navigate to `/campaigns/analytics`
4. Select a campaign from dropdown
5. View analytics data

If issues persist, check:
- Browser console for client-side errors
- Terminal for server-side errors
- Network tab for failed requests

