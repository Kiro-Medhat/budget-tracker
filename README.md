# Budget Tracker (HCI Project)

Angular web application to track income, expenses, budgets, categories, goals, and reports with interactive forms, reactive validation, centralized services, and REST API persistence.

## UI Prototype (Figma)
https://www.figma.com/design/0OITdaYcWlW0GUvvf0QrJP/Untitled?node-id=3-4&t=QrxaMz13tTVkftyq-1

## Tech Stack
* **Frontend:** Angular 19, TypeScript, Reactive Forms
* **Charts & UI:** Chart.js
* **Mock Backend / API:** `json-server` (`db.json` on port `3000`)

## Features
* Register / Login / Logout (pages are protected by a route guard)
* Each user sees only his own data (`userId` comes from `AuthService`)
* Pages: Dashboard, Expenses, Income, Budgets, Categories, Goals, Reports

## Run
```
npm install
npx json-server@0.17.4 --watch db.json --port 3000   # terminal 1
ng serve                                              # terminal 2
```
Open http://localhost:4200

The database starts empty: create an account from the Register page, then add your own data.

> Note: json-server 0.17.4 deletes every record whose `userId` / `categoryId` points to something that does not exist. Keep the ids in `db.json` as numbers.
