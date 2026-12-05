# CyberTrack - Cybersecurity Incident Tracking System

Repository: https://github.com/davidabati1960/INFR3120-Fall26-Project

CyberTrack reports and tracks cybersecurity incidents. The current handoff combines an Angular authentication frontend with the existing Express/EJS incident pages on one browser origin. The incident pages have not yet been converted to Angular, but their Home, Login and Logout controls work with the shared authentication session.

## Current implementation

- Angular Login and Register pages, Bootstrap styling, and responsive navigation.
- Email/password authentication through Passport local authentication.
- Password hashing and per-user salts handled by passport-local-mongoose using PBKDF2; plaintext passwords are not stored.
- MongoDB-backed login sessions using express-session and connect-mongo.
- Login is shown when logged out; Logout is shown when logged in. Register is accessible from the Login page.
- Existing EJS incident reporting and dashboard pages remain available during integration.

## Local setup

Use a Node.js version supported by Angular 21 and the installed backend dependencies. Run commands from the repository root unless stated otherwise.

Install backend dependencies:

```sh
npm install
```

Install frontend dependencies:

```sh
cd client
npm install
cd ..
```

Create `config/.env` locally. Replace the placeholders; never commit real credentials:

```dotenv
MONGODB_URL=YOUR_MONGODB_ATLAS_CONNECTION_STRING
SESSION_SECRET=YOUR_RANDOM_SECRET_AT_LEAST_32_CHARACTERS
FRONTEND_URL=http://localhost:4200
NODE_ENV=development
PORT=3000
```

Generate a session secret locally:

```sh
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

Copy that output into SESSION_SECRET. Keep the same secret between server restarts to preserve existing sessions. Configure Atlas database credentials and network access for the development machine. The application uses the `cybertrack` database.

### Recommended local run: one website, one running server

After installing dependencies and configuring `config/.env`, run from the repository root:

```sh
npm run build:client
npm start
```

Open **http://localhost:3000**. Express serves the built Angular Home/Login/Register pages, the existing EJS incident pages, and the API. No Angular development server is needed for this mode. Keep the Express terminal running. Rebuild the client after changing Angular HTML, TypeScript or CSS; restart Express after changing backend code.

If Express is not running, registration/login cannot reach the database. The server connects to MongoDB and initializes the user index before listening. Check its terminal for startup failures.

### Optional frontend development mode

Keep Express running on port 3000 and run `npm start` in `client` in another terminal. Open http://localhost:4200. The CLI proxy forwards authentication APIs, the temporary incident pages, and their assets to Express. Restart the Angular CLI after changing `proxy.conf.json`.

Use either origin consistently during a test. All navigation links are relative; `/home` redirects to `/`. The built Angular client is served for `/`, `/login`, and `/register` on Express. If the client build is absent, those Express routes redirect to FRONTEND_URL for development.

### Current route ownership

| Browser path | Implementation |
| --- | --- |
| / | Angular homepage |
| /home | Redirect to / |
| /login, /register | Angular authentication pages |
| /incident | Existing EJS incident form |
| /dashboard | Existing EJS dashboard |
| /api/auth/* | Express authentication JSON API |
| /api/incidents | Existing Express incident JSON API |

The incident navigation uses the same Login/Logout state. Its logout button posts to `/api/auth/logout` through `public/scripts/navigation.js` and returns to `/login`. The old EJS homepage is retained on disk but is no longer the active home route.

## Authentication API

All paths below are mounted under `/api/auth`. Send JSON for POST requests. Authentication uses a session cookie, not a JWT. The Angular AuthService uses `withCredentials: true`.

| Method and path | Request | Response |
| --- | --- | --- |
| GET /api/auth/me | No body | `{ "user": null }` when logged out, or a public user object |
| POST /api/auth/register | fullName, email, password, confirmPassword | 201 and a success message; registration does not automatically log in |
| POST /api/auth/login | email, password | Public user object and authenticated session |
| POST /api/auth/logout | Empty object | Session removed and success message |

Public user objects contain only id, fullName, and email. Registration requires a name of 1-80 characters, a valid email, and matching passwords of 12-128 characters. Duplicate accounts return 409; registration validation returns 422; invalid login credentials return 401.

## Project structure

```text
client/
  src/app/             Angular components, routing, module and AuthService
  src/styles.css       Angular stylesheet and Bootstrap imports
  public/images/       Frontend logo
  proxy.conf.json      Development API proxy
config/
  app.js               Express middleware, sessions and API mounting
  database.js          MongoDB connection
  passport.js          Local strategy and session serialization
  .env                 Local secrets; ignored by Git
middleware/
  requireAuth.js       Page and API authentication middleware
models/
  user.js              User schema and password-hashing plugin
  incident.js          Incident schema
routes/
  auth.js              Authentication API
  ...                  Existing incident and EJS routes
public/Content/app.css Existing EJS stylesheet; separate from Angular CSS
views/                 Existing EJS incident pages and partials
server.js              Express startup
```

## Team handoff and remaining integration

### Ramdev - authentication and navigation

Authentication routes, Angular forms, dynamic Login/Logout navigation, and reusable protection middleware are implemented. Help integrate these with the incident components and retest authentication on the deployed site. Record actual test results below; implementation alone is not proof that every flow passed.

### David - incident management and UI

- Implement and connect the incident Angular pages, including update/delete and status changes.
- Attach `requireApiAuth` from `middleware/requireAuth.js` to backend update/delete handlers. Merely creating the middleware does not protect routes.
- Protect the corresponding frontend pages as well; frontend checks do not replace backend authorization.
- Coordinate shared navigation, Bootstrap styling, and responsive layout.

Dashboard and Report Incident use same-origin links to the existing EJS pages. Home always returns to the Angular homepage. Replace these full-page links with Angular router links only after the incident components and matching Angular routes exist. Preserve the API and shared login session. This local routing bridge does not complete the incident Angular conversion.

### Shayan - deployment and final integration

- Deploy the frontend, backend, and cloud database configuration.
- Configure production page/API routing. The same-origin local bridge does not remove the assignment requirement for separate frontend/backend deployment.
- Angular's development proxy is not included in a deployed static frontend. Configure a production reverse proxy for `/api`, or adapt the API base URL and credentialed CORS for the actual backend origin.
- Review session-cookie settings for the real frontend/backend domains. Current cookies use SameSite=Lax and Secure in production; genuinely cross-site deployments need deliberate cookie/CORS configuration and CSRF protection.
- Set a strong SESSION_SECRET, MONGODB_URL, FRONTEND_URL, NODE_ENV=production, and the hosting port configuration. Enable TRUST_PROXY=1 only when the hosting arrangement actually has one trusted proxy hop.
- Verify the complete application on the live URLs with both feature owners.

## Verification checklist

Verified during the authentication repair using local HTTP requests against MongoDB: account creation, duplicate rejection, invalid email, short/mismatched passwords, wrong/unknown credentials, successful login, cookie-backed session persistence, and logout. Browser checks confirmed the styled Register page and navigation from the incident page back to Angular Home on port 3000. UI form-submission testing and deployed-origin acceptance testing remain to be recorded separately. No test credentials belong in this README.

- [x] New account registers and can subsequently log in.
- [x] Duplicate email is rejected.
- [x] Invalid email, short password and mismatched passwords are rejected.
- [x] Wrong password and unknown email receive the generic login error.
- [ ] Successful login changes navigation to Logout.
- [x] A subsequent authenticated session request preserves the user (HTTP test).
- [ ] Browser refresh after submitting the Login form preserves the logged-in UI.
- [x] Logout ends the session; a subsequent HTTP session check returns no user.
- [ ] Logged-out navigation shows Login; Register remains reachable from Login.
- [x] Diagnostic MongoDB user record contained hash and salt, not a plaintext password. The diagnostic account was removed after testing.
- [x] Angular production build succeeds. Verified during handoff cleanup; initial bundle is approximately 666 kB and triggers the 500 kB warning budget, but the build passes.
- [ ] After incident integration, update/delete APIs reject unauthenticated requests.
- [ ] After deployment, authentication works across the actual deployed origins.

## Code references and assistance

- Existing project and Assignment 3 patterns informed Express, Mongoose and EJS structure.
- The professor's INFR3120ClassProject sample informed the Angular NgModule structure: https://github.com/Munieb09/INFR3120ClassProject
- OpenAI ChatGPT/Codex assisted with authentication code, Angular components, styling, debugging, and handoff documentation. These contributions include generated code, not only explanations.
- Angular: https://angular.dev/
- Passport: https://www.passportjs.org/
- Passport-Local Mongoose: https://github.com/saintedlama/passport-local-mongoose
- Express Session: https://expressjs.com/en/resources/middleware/session.html
- Connect Mongo: https://github.com/jdesboeufs/connect-mongo
- Bootstrap: https://getbootstrap.com/
- Font Awesome: https://fontawesome.com/

Each contributor must understand and document their code and comply with the course's external-code rules. This reference list does not establish compliance with the permitted external-code percentage.