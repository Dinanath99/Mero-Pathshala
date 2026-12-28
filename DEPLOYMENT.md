# Mero-Pathshala on Vercel

Import the repository root as one project using the Other framework preset. The root vercel.json builds client/dist and routes /api requests to the Express function. Leave VITE_API_BASE_URL unset for same-origin requests.

Set environment variables in Vercel for each deployed environment. Use a separate test database and credentials for previews.

- MONGO_URI holds a reachable MongoDB connection URI with a database name.
- SECRET_KEY holds a private, high-entropy JWT signing secret.
- CLIENT_URL is the HTTPS site origin without a trailing slash, used for eSewa returns. Payments use the eSewa sandbox only.
- CLOUD_NAME, API_KEY and API_SECRET enable Cloudinary uploads. Lecture video bytes go directly from the browser to Cloudinary.
- OPENAI_API_KEY enables AI responses. ENROLLMENT_WEBHOOK_SECRET must match the enrollment sender.

Redeploy after changing environment variables. Check GET /api/health for function availability and GET /api/v1/course/published-courses for database connectivity. Refresh a nested client route and check that it serves the app.

For local development, run npm ci and npm run dev separately inside server and client. Set server/.env with the required values. The API defaults to port 8000. Run npm test inside server.
