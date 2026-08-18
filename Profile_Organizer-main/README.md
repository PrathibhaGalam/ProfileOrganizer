# Profile Organizer

A student profile organizer built with
![ASP.NET](https://img.shields.io/badge/ASP.NET-512BD4?style=for-the-badge&logo=dotnet&logoColor=white) for the backend and
![Angular](https://img.shields.io/badge/Angular-DD0031?style=for-the-badge&logo=angular&logoColor=white) for the frontend.

This project allows admins and students to manage profile information, coding platform links, certificates, achievements, and authentication.

## Project Structure

- `Backend/` - ASP.NET Core API and database models
- `Frontend/` - Angular application

## Requirements

- .NET SDK
- Node.js and npm
- SQL Server LocalDB
- Angular CLI (installed via the frontend project)

## Run the Backend

1. Open a terminal in the project root.
2. Go to the backend folder:
   ```bash
   cd Backend
   ```
3. Restore packages:
   ```bash
   dotnet restore
   ```
4. Build the backend:
   ```bash
   dotnet build
   ```
5. Apply database migrations:
   ```bash
   dotnet ef database update
   ```
6. Start the API:
   ```bash
   dotnet run
   ```

> The backend uses LocalDB by default. If needed, connect to `Server=(localdb)\MSSQLLocalDB` in SQL Server Management Studio to inspect tables.

## Run the Frontend

1. Open a new terminal.
2. Go to the Angular frontend folder:
   ```bash
   cd Frontend
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the Angular app:
   ```bash
   ng serve
   ```
5. Open the app in the browser:
   ```text
   http://localhost:4200/
   ```

## Features

- Student and admin login
- Student profile management
- Add, edit, and delete student records
- Coding profile tracking for multiple platforms
- Certificate and achievement uploads
- Authentication using JWT
- Responsive dark-themed UI

## Notes

- The backend remains in C# and ASP.NET as requested.
- The frontend has been migrated from React to Angular.
- The project is designed to work together as a full-stack application.
