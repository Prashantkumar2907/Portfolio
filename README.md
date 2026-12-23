# Prashant Kumar, portfolio

One idea runs the whole page: a desk with one slip of paper for every day since September 2024.
The same slips spell the name, run through a claims pipeline, line up as a calendar, shrink an
article to three points and fold into a paper plane.

Plain HTML, CSS and canvas. No dependencies.

- `src/content.mjs` holds every word, date and link. Edit here
- `src/page.mjs` holds the reusable pieces that lay the words out
- `src/style.css` holds the look
- `src/desk.js` draws and moves the paper
- `src/main.js` wires up the name panel, the go-to menu and the contact form
- `build.mjs` puts it together and writes a security policy that allows only this page's own code

```
npm start       # build and serve on http://localhost:3000
npm run build   # build into /build
```

The contact form uses EmailJS and reads the same `REACT_APP_EMAILJS_*` variables as before. If a note fails,
open the page with `?check` and send one to see why.
