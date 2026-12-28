# Bateriku Enterprise — Version 2

This is a dependency-free responsive HTML, CSS and JavaScript implementation of the approved desktop and mobile Figma designs. The deployable files live in `dist/`.

## Run locally

From this directory, run:

```sh
python3 -m http.server 8765 --bind 127.0.0.1 --directory dist
```

Open `http://127.0.0.1:8765/`.

## Production integration

- The global navigation links point to the existing Bateriku development website.
- The vehicle lookup uses illustrative records for `VBY 4821`, `JVD 2408` and `PQR 6719`.
- To connect a live enquiry service, set `data-enquiry-endpoint` on the `<html>` element in `dist/index.html` to the authorised POST endpoint. The form sends `fullName`, `workEmail`, `organisation`, `fleetSize`, `jobTitle` and `contactNumber` as JSON.
- Set `data-enterprise-login-url` to the authorised Enterprise portal URL when it is available.
- Until those values are provided, the form validates and shows a preview-only confirmation, and sign-in displays a preview message.

The site uses local Figma-exported SVG assets and the Inter font files bundled in the Bateriku theme. The web CSS defines the corresponding Bateriku foundation roles and responsive layout styles.
