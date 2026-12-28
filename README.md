# MeroPathshala

[Open the live demo](https://mero-pathshala.vercel.app) · [Browse courses](https://mero-pathshala.vercel.app/course/search) · [Deployment guide](DEPLOYMENT.md)

MeroPathshala is a full-stack learning platform for students and instructors. Visitors can watch short programming lessons without creating an account.

## Try the demo

1. Search for React, Python, SQL or Docker. Select a course and play its public preview.
2. Sign up as a student. Enroll in a free lesson, finish the video, and revisit My Learning to see saved progress.
3. Open the Docker demo to inspect the paid course flow. The checkout uses the eSewa sandbox. Use test credentials only.

Instructors have a separate dashboard for publishing courses, uploading lectures and selecting free previews. The example lessons use on-screen code and have no audio.

## Implementation

- React, Vite, Tailwind CSS and Redux Toolkit Query power the catalog, filters, dashboards and video player.
- Express runs as a Vercel function behind the same origin as the frontend. JWTs travel in HTTP-only cookies.
- MongoDB stores users, course metadata, enrollments, payments and lecture progress. The server checks enrollment before serving the player.
- The browser uploads lesson videos directly to Cloudinary with a server-generated signature.
- The server computes prices from course records and verifies sandbox payment responses. Free courses skip checkout.
- The course assistant answers catalog questions from MongoDB. General chat requires a working OpenAI key.

## Local development

Use Node.js 22. Run these commands in separate terminals after configuring the server environment as described in [DEPLOYMENT.md](DEPLOYMENT.md).

```sh
cd server
npm ci
npm run dev
```

```sh
cd client
npm ci
npm run dev
```

Run `npm test --prefix server` for the server test suite and `npm run build --prefix client` for a production frontend build. A fresh database starts empty. The demo courses live in the hosted catalog.
