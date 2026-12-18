# MyBank

Premium personal finance web app built with React, TypeScript and Vite.

## Run locally

```bash
npm install
npm run dev
```

## Deploy to GitHub Pages

1. Create a GitHub repository named `mybank`.
2. Upload/push the contents of this folder to the `main` branch.
3. In repository Settings → Pages, set the source to **GitHub Actions**.
4. The workflow in `.github/workflows/deploy.yml` builds and deploys the app.
5. The expected URL is `https://YOUR-USERNAME.github.io/mybank/`.

If your repository has a different name, update `base` in `vite.config.ts` to `/<REPOSITORY-NAME>/`.

## Notes

- This is a front-end prototype. Data is saved in the current browser using localStorage.
- It does not connect to banks or sync between devices.
- Use Settings → Export backup to download a JSON backup.
- Imported CSV files are parsed locally in the browser.
- Do not use this prototype as the sole record of important financial data.
