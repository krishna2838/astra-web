# ASTRA Official Website (`com.astra.app`)

Static editorial website for **ASTRA**, built with HTML5, modular CSS (`css/tokens.css`, `css/styles.css`), and vanilla JavaScript (`js/site-config.js`, `js/main.js`) — zero build step and zero heavy frameworks.

## Centralized Configuration

Edit **`js/site-config.js`** once to update every page (`/`, `/privacy`, `/delete-account`, `/terms`, `/404.html`):

- `APP_NAME` (`"ASTRA"`)
- `PACKAGE_NAME` (`"com.astra.app"`)
- `SUPPORT_EMAIL` (`"mynotes.office@gmail.com"`)
- `PLAY_STORE_URL` (`""` while in Closed Testing; setting a Play URL automatically converts all Play/Beta buttons into direct Play Store links)
- `SITE_URL` (`"https://astra-web-mu-three.vercel.app"`)
- `EFFECTIVE_DATE` (`"December 18, 2026"`)

## Local Preview

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080` in your browser.
