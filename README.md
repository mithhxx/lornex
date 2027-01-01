# Lornex Storefront

## Configuration

Set `VITE_API_URL=https://lornex-1.onrender.com` in Netlify for the production backend. The storefront defaults to this URL when the variable is omitted and normalizes trailing slashes or a trailing `/api` path.

Set `VITE_GOOGLE_CLIENT_ID` to enable Google sign-in and `VITE_ADMIN_EMAILS` to identify storefront accounts allowed to open the admin dashboard.

Run `npm install`, `npm run lint`, and `npm run build` to validate the frontend.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
