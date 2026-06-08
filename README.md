# DecodeLabs Full Stack Internship Submission

Hey there! This repository contains my final submission for the DecodeLabs Full-Stack Development Internship. I have built a fully functional Zomato/Swiggy-style food delivery platform from scratch. 

The main challenge here was to avoid using quick frameworks like Bootstrap or Express.js. Instead, everything is built using pure, vanilla technologies to really understand how things work under the hood.

##  What I Built (Project Milestones)

- **Project 1 (Frontend Layout):** Designed a clean, fully responsive UI using semantic HTML5 and vanilla CSS (mostly Grid and Flexbox). It looks sharp on mobile screens, tablets, and desktops, and handles the interactive shopping cart sidebar.
- **Project 2 (Vanilla Node.js Backend):** Built a custom backend server using Node's native HTTP module. Since I didn't use Express, I handled the incoming request data streams, URL routing, and CORS headers manually.
- **Project 3 (MySQL Database Integration):** Swapped out temporary local array storage for a permanent relational MySQL database. I used the native `mysql2` driver to handle database connection pools and safely execute raw SQL queries to save orders and order items during checkout.

## Repository Map

Here is a quick look at how the files are organized in this folder:
- `index.html` — The core structure of the food delivery platform.
- `style.css` — Custom styling, layout rules, and responsiveness settings.
- `app.js` — Frontend logic that fetches the restaurant data from the backend and handles the cart mechanics.
- `server.js` — The native Node.js server that runs the API endpoints and talks to the database.
- `schema.sql` — My database setup script containing the table structures and seeded data.
- `/images` — Local directory where all the restaurant food photos are stored.

## How to Run It Locally

1. **Database:** Import the queries inside `schema.sql` into your local MySQL Workbench to set up the `zomato_db` database.
2. **Install Driver:** Run `npm install mysql2` in your terminal to install the native connection library.
3. **Configure Password:** Update the database password inside `server.js` to match your local MySQL configuration.
4. **Boot the Server:** Run `node server.js` (or `nodemon server.js`) to start the backend engine.
5. **Open Frontend:** Simply open `index.html` directly in your browser, add items to your cart, and place an order!
