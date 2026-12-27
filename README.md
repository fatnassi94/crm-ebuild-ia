# CRM E-BUILD IA

A French-language demo CRM for a digital agency: prospects, reminders, tickets, quotes, invoices and tasks, with an AI assistant. All business data is fictional.

## Technologies

- Static HTML, CSS and JavaScript in `public/`, with no framework, dependencies or build step
- One Netlify Function at `/api/ia` that calls the AI provider from the server

## Run locally

Run `netlify dev` from the project root. The assistant needs `GEMINI_API_KEY` in the environment.
