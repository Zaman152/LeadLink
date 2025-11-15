# Instantly.ai Integration Troubleshooting Guide

## ✅ Quick Verification Checklist

### 1. Check Dev Server is Running
```bash
cd frontend
npm run dev
```
Look for: `Ready on http://localhost:3000` (or another port)

### 2. Test API Routes Directly

Open these URLs in your browser while dev server is running:

- **Test Route**: `http://localhost:3000/api/instantly/test`
  - Should return: `{"message": "Instantly.ai API routes are working!"}`

- **Campaigns Route**: `http://localhost:3000/api/instantly/campaigns`
  - Should return campaigns data or mock data

- **Analytics Overview**: `http://localhost:3000/api/instantly/analytics/overview?campaign_id=1&start_date=2024-01-01&end_date=2024-12-31`
  - Should return analytics data or mock data

### 3. Check Environment Variables

Create `frontend/.env.local`:
```env
INSTANTLY_API_KEY=YTliM2U0YmYtZDQ1YS00ZGI2LWExOWMtZTE5NzIxMmVmMmEyOnhrcFNNelRtS1FUaw==
INSTANTLY_API_BASE_URL=https://api.instantly.ai
```

**CRITICAL**: After creating/editing `.env.local`, you MUST restart the dev server!

### 4. Check Browser Console

1. Open browser DevTools (F12)
2. Go to Console tab
3. Navigate to `/campaigns/analytics`
4. Look for:
   - `Fetching campaigns from /api/instantly/campaigns`
   - `Campaigns API response status: 200`
   - Any error messages

### 5. Check Terminal/Server Logs

Look for:
- `Fetching campaigns from Instantly.ai...`
- `API URL: https://api.instantly.ai/api/v2/campaigns`
- `Instantly API response status: 200`
- Any error messages

## 🐛 Common Issues & Solutions

### Issue: ERR_CONNECTION_REFUSED

**Cause**: Dev server not running or wrong port

**Solution**:
```bash
# Check if server is running
# Look for process on port 3000

# Start server
cd frontend
npm run dev

# If port 3000 is taken, Next.js will use 3001, 3002, etc.
# Check terminal output for actual port
```

### Issue: 404 Not Found on API Routes

**Cause**: Wrong file structure or route not exported

**Solution**:
1. Verify file structure:
   ```
   frontend/app/api/instantly/campaigns/route.ts
   ```
2. Check file exports `GET` function:
   ```typescript
   export async function GET(request: NextRequest) {
     // ...
   }
   ```
3. Restart dev server after creating new routes

### Issue: Empty Array or No Campaigns

**Cause**: API key invalid or no campaigns in Instantly.ai

**Solution**:
1. Verify API key is correct
2. Check Instantly.ai dashboard for campaigns
3. API will return mock data as fallback if real API fails
4. Check browser console for error messages

### Issue: CORS Errors

**Cause**: Using absolute URL instead of relative path

**Solution**:
- ✅ Use: `/api/instantly/campaigns` (relative)
- ❌ Don't use: `http://localhost:3000/api/instantly/campaigns` (absolute)

### Issue: Environment Variables Not Working

**Cause**: Wrong file location or server not restarted

**Solution**:
1. File must be: `frontend/.env.local` (not root `.env.local`)
2. Restart dev server after changes
3. Variables must NOT have `NEXT_PUBLIC_` prefix (server-side only)
4. Check terminal for: `API Key present: true`

## 🔍 Debugging Steps

### Step 1: Test Basic Route
```bash
# Open in browser
http://localhost:3000/api/instantly/test
```
Should return JSON with message.

### Step 2: Test Campaigns Route
```bash
# Open in browser
http://localhost:3000/api/instantly/campaigns
```
Should return campaigns array or mock data.

### Step 3: Check Network Tab
1. Open DevTools → Network tab
2. Navigate to `/campaigns/analytics`
3. Look for requests to `/api/instantly/*`
4. Check:
   - Status code (200 = success)
   - Response body
   - Request headers

### Step 4: Check Server Logs
Look in terminal for:
- API calls being made
- Response status codes
- Error messages
- Mock data fallback warnings

## 📝 File Structure Verification

Your structure should be:
```
frontend/
├── app/
│   ├── api/
│   │   └── instantly/
│   │       ├── campaigns/
│   │       │   └── route.ts ✅
│   │       ├── analytics/
│   │       │   ├── overview/
│   │       │   │   └── route.ts ✅
│   │       │   ├── daily/
│   │       │   │   └── route.ts ✅
│   │       │   └── steps/
│   │       │       └── route.ts ✅
│   │       └── test/
│   │           └── route.ts ✅
│   └── campaigns/
│       └── analytics/
│           └── page.tsx ✅
├── lib/
│   ├── instantly-types.ts ✅
│   └── api.ts ✅
└── .env.local ✅ (create this)
```

## 🎯 Expected Behavior

### When API Works:
- Real data from Instantly.ai
- Campaigns list populated
- Analytics metrics displayed
- Charts show real data

### When API Fails (Fallback):
- Mock data returned automatically
- Campaigns list shows test campaigns
- Analytics shows sample metrics
- Console shows: "API failed, returning mock data as fallback"

## 🚀 Quick Fix Commands

```bash
# 1. Clean build cache
cd frontend
rm -rf .next

# 2. Restart dev server
npm run dev

# 3. Test API route
# Open: http://localhost:3000/api/instantly/test

# 4. Check logs
# Watch terminal for API calls and responses
```

## 📞 Still Not Working?

1. **Check Next.js version**: Should be 14.0.4 or higher
2. **Verify TypeScript**: All routes should be `.ts` files
3. **Check imports**: All routes import from `next/server`
4. **Verify exports**: All routes export `GET` function
5. **Test with mock data**: Set `USE_MOCK_DATA=true` in `.env.local` to force mock mode

## ✅ Success Indicators

You'll know it's working when:
- ✅ `/api/instantly/test` returns JSON
- ✅ `/api/instantly/campaigns` returns data
- ✅ `/campaigns/analytics` page loads
- ✅ Campaign dropdown is populated
- ✅ Metrics cards show numbers
- ✅ No errors in browser console
- ✅ No errors in terminal

