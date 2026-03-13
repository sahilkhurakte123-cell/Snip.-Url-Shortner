# Snip — URL Shortener Frontend

React + Vite + Tailwind CSS frontend for the URL Shortener Spring Boot backend.

## Stack
- React 18
- Vite 5
- Tailwind CSS 3
- React Router v6
- Axios (with interceptors + JWT)
- React Hot Toast

## Setup

```bash
npm install
npm run dev
```

App runs at: http://localhost:3000

Backend must be running at: http://localhost:8080

## Project Structure

```
src/
  api/
    axiosInstance.js     # Axios with JWT interceptor + proxy
  context/
    AuthContext.jsx      # Auth state (login, register, logout)
  components/
    Navbar.jsx           # Top nav with user info + logout
    PrivateRoute.jsx     # Route guard
  pages/
    Login.jsx            # Sign in page
    Register.jsx         # Create account page
    Dashboard.jsx        # Main app — shorten + manage links
```

## API Endpoints Used
- POST /api/auth/register
- POST /api/auth/login
- POST /api/urls/shorten
- GET  /api/urls
- DELETE /api/urls/{id}

## Notes
- JWT token stored in localStorage as `snip_token`
- Axios proxy configured in vite.config.js to forward /api → localhost:8080
- 401 responses automatically redirect to /login
