# Architecture Overview — Buildersample

> Static luxury builders portfolio website featuring HTML/CSS/JS interactive views, contact validation, and automated site/a11y contract tests.

## Repository Structure (Top-Level)

- `.github/`
- `assets/`
- `css/`
- `js/`
- `tests/`
- `.gitattributes`
- `.gitignore`
- `index.html`
- `LICENSE`
- `package.json`
- `README.md`
- `SECURITY.md`

## How It Works

- Entry points and scripts are documented in [README.md](./README.md).
- Run `npm test` to execute the automated test suite.
- Automated CI checks run via GitHub Actions (`.github/workflows/`).

## Security & Governance

- **License:** [LICENSE](./LICENSE) (MIT)
- **Vulnerability Disclosure:** [SECURITY.md](./SECURITY.md)
- **Secrets Policy:** Never commit API keys, tokens, or credentials; all repositories are scanned clean.
