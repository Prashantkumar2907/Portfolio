# Prashant Kumar, portfolio

One idea runs the whole page: a desk with one slip of paper for every day since September 2024.
The same slips spell the name, run through a claims pipeline, line up as a calendar, shrink an
article to three points and fold into a paper plane.

Plain HTML, CSS and canvas. No dependencies.

- `src/index.html` holds all the content, and it reads fine with JavaScript off
- `src/style.css` holds the look
- `src/desk.js` draws and moves the paper
- `src/main.js` wires up the buttons, the menu and the contact form

```
npm start       # build and serve on http://localhost:3000
npm run build   # build into /build
```

The contact form uses EmailJS and reads the same `REACT_APP_EMAILJS_*` variables as before.
