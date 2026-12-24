# Pratyaksh Srivastava’s portfolio

Install Node.js 24 and run `npm ci`. Use `npm run dev` for local development.

Run `npm run build` to generate the static site in `dist/` for a domain root. Use `npm run preview` to inspect it. For a subdirectory, pass its path at build time, for example `npm run build -- --base=/Pratyaksh-Srivastava/`. Each portfolio route has an index file for direct visits. Configure your static host to serve `404.html` for unknown URLs.

## GitHub Pages

Select **Settings → Pages → Build and deployment → Source → GitHub Actions** in the repository. Under **Actions → Portfolio**, choose **Run workflow** on `main` to publish. Pushes to `main` and pull requests build the site automatically.

## Browser tests

With Python 3 available, run `npx playwright install --with-deps chromium firefox` once and then `npm test`. The suite builds the Pages artifact and exercises it at desktop and phone widths.
