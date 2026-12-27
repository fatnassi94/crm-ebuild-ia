# Project notes

- `public/`: the whole interface (`index.html`, `app.js`) and its fictional data (`data.js`).
- `api/ia.mjs`: AI request handler, exporting `GET` and `POST`. It is shared with Vercel.
- `netlify/functions/ia.mjs`: thin Netlify wrapper that serves the handler at `/api/ia`.
- `netlify.toml`: publish and functions directories. There is no build command.

## Conventions

- No framework, `package.json` or dependencies. Interface text and code comments are in French.
- The site files were supplied by the owner and copied byte for byte. Do not reformat them.
- `GEMINI_API_KEY` is read at run time only. Never print it or write it to a file.
