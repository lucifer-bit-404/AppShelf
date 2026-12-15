# AppShelf

A clean, lightweight showcase and direct-download hub for ready-to-use applications, games, and utilities. Designed so anyone can download builds directly and share feedback without navigating source repositories.

## Features

- **Direct Downloads and Browser Games:** One-click access to packaged releases and browser games that launch in a new tab.
- **Category Filtering:** Browse builds by platform (`All`, `Android`, `Desktop`, `Upcoming`).
- **Clear Installation Notes:** Step-by-step guidance for installing sideloaded builds safely.
- **User Feedback:** Built-in feedback form to report bugs, share reviews, or suggest features.
- **Zero-Build Static Architecture:** Built with pure HTML, CSS, and vanilla JavaScript for fast loading and instant deployment on Vercel.

## Live Demo

- **Project Hub:** `https://appshelf-teal.vercel.app/#projects`

## Tech Stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Hosting & CI/CD:** Vercel + GitHub
- **Release Distribution:** GitHub Releases

## Adding a New Project

Projects are rendered dynamically from the project list in JavaScript. To add a new release:
1. Upload the packaged binary (`.apk`, `.exe`, `.zip`) to the project's GitHub Releases.
2. Copy the direct asset download URL.
3. Add a new entry to the projects array in `app.js` and push to `main`. For a browser game, set `playUrl` to its hosted page instead of a download URL.
