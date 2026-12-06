# Deployment

## GitHub Pages

The `Quality & Deploy` workflow runs formatting, strict types, domain tests, production dependency auditing, a root-mounted production build and browser checks. A successful push to `main` then builds the export with `NEXT_PUBLIC_BASE_PATH=/aurelium` and publishes `out/` through the official GitHub Pages Actions.

Repository settings must use **GitHub Actions** as the Pages publishing source. The `github-pages` environment records the deployment URL. Pull requests run validation without publishing. The workflow uses read-only repository access by default; only the deployment job receives Pages and OIDC write permissions. No deployment token is stored in the repository.

The public URL is [andrewclements84.github.io/aurelium](https://andrewclements84.github.io/aurelium/).

For a renamed repository, change the deployment base-path variable, README links, product source link and metadata. A custom domain typically uses an empty base path.

## Containers

The included multi-stage Dockerfile produces an unprivileged Nginx container serving the static export at `/`. Build and run it with:

```bash
docker build -t aurelium:local .
docker run --rm -p 8080:8080 aurelium:local
```

Open [localhost:8080](http://localhost:8080). The image contains the exported site, not Node.js, development dependencies, credentials, or the source checkout. The Nginx configuration serves exact route directories and returns the exported 404 page for unknown paths.

The Kubernetes manifest is an **example**, not a deployment performed by this project. Replace `aurelium:local` with a published image reference (preferably an immutable digest), provide an image through your registry or local cluster, and adapt the namespace, ingress, TLS and network policies to your environment before applying it. The sample sets resource bounds, health probes, a non-root user, dropped capabilities and a read-only root filesystem with writable temporary storage.

Container and Kubernetes examples are provided for review and have not been exercised against a Docker daemon or cluster as part of the GitHub Pages release. GitHub Pages is the verified hosting target.

## Preview a subpath build

```bash
# POSIX shell
NEXT_PUBLIC_BASE_PATH=/aurelium npm run build
NEXT_PUBLIC_BASE_PATH=/aurelium npm start
```

```powershell
# PowerShell
$env:NEXT_PUBLIC_BASE_PATH = '/aurelium'
npm run build
npm start
```

Visit `/aurelium/`. The preview server binds to loopback and is intended for local verification; use a proper static host or the container for deployment.

## Protected main branch

Changes to `main` must go through a pull request with a successful **Verify application** check supplied by GitHub Actions. Branches must be up to date, review conversations must be resolved, and merges must preserve linear history. Force pushes and branch deletion are disabled, and the rules apply to administrators too.

The repository has no mandatory external approval count, so its sole maintainer can merge their own tested pull requests. Squash merging is supported. The deployment job is not a required PR check because it runs only after merging to `main`.

Dependabot checks npm packages and GitHub Actions monthly. Its pull requests are proposals and do not deploy automatically. Review and test updates before merging. Node type-definition major upgrades are excluded while the runtime remains Node 22; reassess that constraint together with `.nvmrc`, the container runtime and CI when upgrading Node.

## Rollback

Revert the relevant source commit on `main` and allow the same validation and deployment workflow to run. Previous successful Pages deployments and their source commits remain visible in the repository deployment history. Browser-saved demo state is versioned independently of deploys; bump the persistence version if a future change is incompatible.
