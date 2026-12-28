# Portfolio — Sampreeth Miriyala

My portfolio site: selected work on the home page, plus a longer case study for Trendbot Daily.
**Plain HTML, CSS and JavaScript, with no build step and no dependencies.** Every file here is the
file that gets served.

```
portfolio/
├── index.html                      <- home page
├── work/trendbot/index.html        <- Trendbot Daily case study
├── assets/
│   ├── css/styles.css              <- colours are the custom properties at the top
│   ├── js/main.js                  <- scroll-driven motion and its on/off switch
│   └── img/                        <- icon, social preview, Trendbot posts
└── .github/workflows/deploy.yml    <- GitHub Pages deployment
```

Animations are on by default. The switch in the footer turns them off, and the choice is remembered.

To add a project, copy one of the `<article class="panel ...">` blocks in `index.html`. For a longer
write-up, copy `work/trendbot/` and link to it from the panel.

## Run locally

Any static server works. Pick one:

```powershell
# Python
python -m http.server 8000

# Node
npx serve .
```

Then open <http://localhost:8000>. Opening `index.html` directly as a `file://` URL also
works, but a server matches production more closely.

---

# Deployment

Four options below. **GitHub Pages is the recommended one** — free, custom-domain capable, and
the workflow is already committed.

## Option A — GitHub Pages (recommended)

### 1. Create the repository

For a URL of `https://sampreeth2002.github.io`, the repo **must** be named
`Sampreeth2002.github.io`. Any other name gives you
`https://sampreeth2002.github.io/<repo-name>/` instead.

```powershell
cd C:\Users\samiriyala\portfolio
git init -b main
git add .
git commit -m "Add portfolio site"
```

Then create and push the remote — with the GitHub CLI:

```powershell
gh repo create Sampreeth2002.github.io --public --source=. --remote=origin --push
```

Or manually, if you created the repo in the browser first:

```powershell
git remote add origin https://github.com/Sampreeth2002/Sampreeth2002.github.io.git
git push -u origin main
```

### 2. Turn on Pages

GitHub → your repo → **Settings** → **Pages** → under *Build and deployment*, set
**Source = GitHub Actions**.

That's it. The workflow in `.github/workflows/deploy.yml` runs on every push to `main`.
Watch it under the **Actions** tab; the first run takes about a minute.

> If you'd rather not use Actions at all, set *Source = Deploy from a branch*, branch `main`,
> folder `/ (root)`. The `.nojekyll` file makes that work correctly. You can then delete the
> workflow.

### 3. Custom domain (optional)

If you own e.g. `sampreeth.dev`:

1. At your DNS provider add either
   - four `A` records for the apex domain → `185.199.108.153`, `185.199.109.153`,
     `185.199.110.153`, `185.199.111.153`, or
   - a `CNAME` for `www` → `sampreeth2002.github.io`
2. Repo → **Settings → Pages → Custom domain** → enter the domain → **Save**
3. Tick **Enforce HTTPS** once the certificate is issued (a few minutes)

GitHub commits a `CNAME` file for you. Update `robots.txt` and `sitemap.xml` to the new
domain afterwards.

## Option B — Azure Static Web Apps

Fits naturally given the Azure work, and the free tier covers a portfolio.

```powershell
az login
az staticwebapp create `
  --name sampreeth-portfolio `
  --resource-group rg-portfolio `
  --source https://github.com/Sampreeth2002/Sampreeth2002.github.io `
  --location centralindia `
  --branch main `
  --app-location "/" `
  --output-location "" `
  --login-with-github
```

Create the resource group first if needed:
`az group create --name rg-portfolio --location centralindia`

This adds its own GitHub Actions workflow to the repo and picks up
`staticwebapp.config.json` for headers and caching. The portal path
is: **Create resource → Static Web App → Plan: Free → Deployment: GitHub → app location `/`,
API location blank, output location blank**.

## Option C — Netlify

```powershell
npm i -g netlify-cli
netlify deploy --dir . --prod
```

Or drag the `portfolio` folder onto <https://app.netlify.com/drop>. No build command, publish
directory `.`.

## Option D — Vercel

```powershell
npm i -g vercel
vercel --prod
```

Choose *Other* as the framework preset; leave build command empty and output directory `.`.

---

## After deploying

- [ ] Open the live URL on a phone as well as a laptop
- [ ] Check the social preview: paste the URL into
      [LinkedIn Post Inspector](https://www.linkedin.com/post-inspector/) and
      [X Card Validator](https://cards-x.indigo.io/) — `og.png` should appear
- [ ] Add the URL to your GitHub profile, LinkedIn *Contact info* → *Website*, and X bio
- [ ] Run [PageSpeed Insights](https://pagespeed.web.dev/) — this site should score in the high 90s

## Updating content

Edit `index.html` directly, then:

```powershell
git add -A
git commit -m "Update portfolio"
git push
```

The deploy is automatic.

## Content rules

This is a public page, so work is described through technologies and relative improvements
(for example, "latency cut by 88%"), not internal scale, usage or timing figures.
