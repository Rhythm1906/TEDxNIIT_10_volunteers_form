# TEDxNIIT_10_volunteers_form

Volunteer Registration Form for TEDxNIIT 10th Edition.

## What is included

- React front end with a Three.js stage backdrop
- Volunteer application form with name, enrollment number, phone, email, and team selection
- Inline team explanations for Capture, Tech, Design, Operations, and Experience teams
- Express API that saves submissions to a CSV or XLSX file
- Success screen with contact details and a link to the TEDxNIIT information page
- About page that explains the event and volunteer contribution

## Run locally

1. Install dependencies with `npm install`
2. Start both apps with `npm run dev`
3. Open the site at the Vite URL shown in the terminal

## Spreadsheet export

By default, the backend writes submissions to `data/volunteer_list.xlsx`.

To change the format or file path, copy `.env.example` to `.env` and edit:

- `EXPORT_FORMAT=xlsx` or `EXPORT_FORMAT=csv`
- `EXPORT_FILE_PATH=./data/your-file.xlsx` or `./data/your-file.csv`
- `VITE_CONTACT_PRIMARY` and `VITE_CONTACT_SECONDARY` for the numbers shown after submission

## API

- `GET /api/health` checks the server status
- `POST /api/submissions` saves a volunteer response
- `GET /api/submissions/export` downloads the current spreadsheet file
