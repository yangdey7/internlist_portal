# InternListPortal

InternListPortal is a web app for posting internships and managing applications. Anyone can browse openings. Students sign in to apply with a PDF résumé and track decisions in their profile. Administrators publish listings, review applications, and manage user accounts.

[Express](server.js) serves the HTML, CSS, and JavaScript in [public/](public/) alongside the JSON API. Mongoose stores users, internships, and applications in MongoDB. Résumés stay on disk. The frontend needs no separate build or server.

> **Use sample data for local development.** Express serves `/uploads` publicly, and Git tracks files in `uploads/resumes/`. Anyone with a résumé URL can open it. Deleting an application leaves its PDF on disk.

## Run locally

### 1. Install dependencies

You'll need Node.js with npm and a running MongoDB instance. These instructions use Node.js 22. Login and password resets also need a Gmail account that can send mail through Nodemailer.

```sh
git clone https://gitlab.com/Yangdey/internlistportal.git
cd internlistportal
npm ci
```

If you already have a checkout, run `npm ci` in the project root. If the ngrok download fails during installation, skip the development dependencies with `npm ci --omit=dev` and use `npm start` in step 3.

### 2. Configure the environment

Create a local `.env` beside `server.js`. Replace the placeholders and adjust `MONGO_URI` if you use a different database. Keep the file out of version control.

```dotenv
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/internlistportal
FRONTEND_URL=http://localhost:5000
JWT_SECRET=replace-with-random-secret
JWT_REFRESH_SECRET=replace-with-another-random-secret
JWT_EXPIRES=1h
JWT_REFRESH_EXPIRES=7d
EMAIL_USER=your-sender@gmail.com
EMAIL_PASS=your-gmail-app-password
```

Run this command twice and use a different output for each JWT secret.

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

[The mail helper](utils/sendEmail.js) uses `EMAIL_USER` and `EMAIL_PASS` to send login codes and password reset links. `FRONTEND_URL` sets the base URL for reset links, which expire after five minutes.

### 3. Start and verify

```sh
npm run dev
```

Nodemon restarts the server when files change. Use `npm start` to run without automatic restarts. Wait for **Connected to MongoDB**, then open [http://localhost:5000](http://localhost:5000).

| Check | Expected result |
| --- | --- |
| [GET /api/auth/ping](http://localhost:5000/api/auth/ping) | `{"ok":true,"route":"auth"}` confirms Express is responding. |
| [GET /api/internships](http://localhost:5000/api/internships) | A JSON array confirms the database query works. A new database returns `[]`. |

The server starts listening before MongoDB connects. If only the first check passes, check `MONGO_URI` and the MongoDB service. The server writes logs to `logs/combined.log` and `logs/error.log`.

## Try the application workflow

The project has no seeded administrator or sample listings. Use two test accounts with inboxes you can access. Separate browser profiles let you keep both accounts signed in.

1. **Register both accounts** at [Register](http://localhost:5000/register.html). The form creates students. Each password needs at least eight characters, including uppercase and lowercase letters, a number, and a symbol.
2. **Set up an administrator** in your local development database. Find one test account by email in the `users` collection and change its `role` from `student` to `admin`. Leave the second account as a student.
3. **Sign in** to each account at [Login](http://localhost:5000/login.html). Submit your email and password, then enter the six-digit code from your inbox. The code expires after two minutes. The login endpoint allows five requests per IP address every ten minutes.
4. **Publish an internship** as the administrator. From the dashboard, open **Internship Posts → + Add Internship**, complete the form, and select **Save**.
5. **Apply** as the student. Choose **View Details** on the listing, attach a sample PDF up to 2 MiB, and select **Apply Now**. Each student can apply once per internship. Open **Profile** to confirm the application is `pending`.
6. **Review the application** as the administrator. Open **Manage Applications**, select **View Resume**, then change the status to **Accepted** or **Rejected**. Refresh the student's **Profile** to see the decision.

`npm test` currently exits with a placeholder error. Use the checks above to verify a local setup.

## Code guide

| Location | Responsibility |
| --- | --- |
| [server.js](server.js), [config/db.js](config/db.js) | Start Express, mount API routes and static files, and connect to MongoDB. |
| [routes/](routes/), [controllers/](controllers/) | Handle authentication, password resets, users, internships, and applications. [Application routes](routes/applicationRoutes.js) configure Multer's PDF and size checks. |
| [models/](models/) | Define the user, internship, and application schemas. |
| [middleware/authMiddleware.js](middleware/authMiddleware.js), [utils/](utils/) | Check the JWT in the HttpOnly `accessToken` cookie, enforce role checks on protected routes, issue tokens, and send email. |
| [public/](public/), [public/js/](public/js/) | Render the student and administrator pages and call the API. |

## Local development notes

- **Uploads** require a writable `uploads/resumes/` directory. If you clear out the PDFs, keep the directory in place.
- **Internship Posts** loads DOMPurify from cdnjs. If the form opens but fails to save, check that your browser can load the script in [internships.html](public/internships.html).
- **Access control** needs review before exposing the server. Some user management routes lack authorization checks, and registration accepts a client-supplied role.
- **Host configuration** assumes `http://localhost:5000` in [forgot-password.html](public/forgot-password.html), [reset-password.html](public/reset-password.html), and [dashboard.js](public/js/dashboard.js). Changing `FRONTEND_URL` alone leaves those requests pointing at localhost.

### Optional ngrok configuration

The existing CORS setting in [server.js](server.js) references the domain in this command. Local development works without a tunnel. Only use the command with access to that domain and an instance suitable for public access.

```sh
ngrok http --url=beamy-werner-trilingually.ngrok-free.dev 5000
```
