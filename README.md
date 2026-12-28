<p align="center">
  <img src="client/public/meropathshala.svg" width="72" height="72" alt="MeroPathshala open book" />
</p>

<h1 align="center">MeroPathshala</h1>

<p align="center">
  A full-stack learning platform for publishing video courses and tracking student progress.
</p>

<p align="center">
  <a href="https://mero-pathshala.vercel.app/">Live application</a> ·
  <a href="https://mero-pathshala.vercel.app/course/search">Course catalog</a> ·
  <a href="https://mero-pathshala.vercel.app/course-detail/6b328043351643199c35ffda">Watch a 24-second lesson</a> ·
  <a href="./DEPLOYMENT.md">Deployment guide</a>
</p>

## Explore the demo

Start with the [React counter lesson](https://mero-pathshala.vercel.app/course-detail/6b328043351643199c35ffda). Its public preview shows how a state update changes the counter. No sign-in is required. The catalog also includes [Python lists](https://mero-pathshala.vercel.app/course-detail/6b32804a351643199c35fff0), [SQL reports](https://mero-pathshala.vercel.app/course-detail/6b328050351643199c360006) and [Docker port mapping](https://mero-pathshala.vercel.app/course-detail/6b328056351643199c36001c).

| Role | Try this workflow |
| --- | --- |
| Visitor | Search by topic, combine category filters, compare prices and play public previews. |
| Student | Enroll in a free course, finish a lecture and return to **My Learning** to check saved progress. |
| Instructor | Open **Studio → Courses**, create a draft, set a price in NPR, upload a lecture and choose whether to offer a free preview. |
| Administrator | Review courses across instructors, edit course details and view aggregate sandbox sales. |

Sign up as a student or instructor. Existing accounts sign in with email and password. The server reads the role from MongoDB. Public signup cannot create an administrator.

## Architecture

```mermaid
flowchart LR
    UI[React + Redux Toolkit Query] -->|Same-origin API| API[Express on Vercel]
    API -->|Mongoose| DB[(MongoDB Atlas)]
    API -->|Upload signature| UI
    UI -->|Direct video upload| Media[Cloudinary]
    UI -->|Sandbox checkout| Pay[eSewa]
    API -->|Verify payment status| Pay
    API -->|Optional general chat| AI[OpenAI]
```

| Layer | Implementation |
| --- | --- |
| Web client | React, Vite, React Router, Tailwind CSS and Radix UI |
| Data and session state | Redux Toolkit Query, HTTP-only JWT cookies and server-side role checks |
| API | Express, Mongoose and MongoDB |
| Video | Signed Cloudinary uploads and native browser playback |
| Deployment | Vercel static build and one Express function under the same origin |

### Engineering decisions

- **Video uploads** go directly from the browser to Cloudinary. Express authorizes the instructor and signs the request, keeping the Cloudinary secret on the server and large videos out of the function request body.
- **Course access** is checked on the server. Public course details omit restricted video URLs for unenrolled visitors. Instructors manage their own courses and administrators can manage the full catalog.
- **Course updates** invalidate cached course, lecture and storefront queries. Switching accounts clears account-specific client data.
- **Enrollment** uses the price saved in MongoDB. Free courses activate immediately. Paid courses use signed eSewa sandbox requests and server-side verification.
- **Progress** is recorded when a video ends or a student explicitly marks the course complete.

## Run locally

Use Node.js 22, npm and a MongoDB database. The frontend and backend have separate lockfiles.

```bash
git clone https://github.com/Dinanath99/Mero-Pathshala.git
cd Mero-Pathshala
npm ci --prefix server
npm ci --prefix client
```

Create `server/.env` using a private development database and signing secret. Generate a random secret with `openssl rand -hex 32`. Keep the file out of Git.

```dotenv
MONGO_URI=mongodb://127.0.0.1:27017/meropathshala
SECRET_KEY=replace_with_your_generated_secret
CLIENT_URL=http://localhost:5173
PORT=8000
```

Start each process in its own terminal from the repository root.

```bash
npm run dev --prefix server
```

```bash
npm run dev --prefix client
```

Open [the web client](http://localhost:5173) and check [API health](http://localhost:8000/api/health). A fresh database starts empty. Create an instructor account to publish your first course.

### Optional integrations

| Server variables | Capability |
| --- | --- |
| `CLOUD_NAME`, `API_KEY`, `API_SECRET` | Cloudinary uploads for lectures, thumbnails and avatars |
| `OPENAI_API_KEY` | General assistant replies. Course counts and recommendations can use MongoDB alone. |
| `ENROLLMENT_WEBHOOK_SECRET` | Authenticated enrollment submissions from an external form |

The development client defaults to `http://localhost:8000/api/v1`. Set `VITE_API_BASE_URL` only for a different API origin. Never put secrets in variables prefixed with `VITE_`.

## Testing and deployment

```bash
npm test --prefix server
npm run build --prefix client
```

The Node test suite covers studio permissions, course edits, profile updates, publication rules, payment verification, duplicate callbacks and API startup. Tests use mocks for external payment responses.

Each push to `main` triggers a Vercel production build from the repository root. A successful build updates [the live application](https://mero-pathshala.vercel.app/). [vercel.json](vercel.json) installs both packages, builds the frontend and routes API requests to [the Express entry point](api/handler.mjs). Follow the [deployment guide](DEPLOYMENT.md) for environment settings and checks.

## Demo boundaries

- Checkout is restricted to the eSewa **sandbox**. Use test credentials only. No live payments are supported.
- General AI chat requires a working provider key. The hosted demo currently supports catalog questions.
- The example lessons are silent, with instructions shown on screen. They are hosted in the demo environment and are not bundled with a new local database.
