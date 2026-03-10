# CLAUDE.md Templates

Pick the template that matches your project type. Copy it to your project root as `CLAUDE.md` and customize the `TODO` sections.

## Which template should I use?

```
Is it a mobile app?
  └─ Yes → mobile/
  └─ No → Does it have a frontend?
             └─ Yes → Does it also have a backend in the same repo?
                        └─ Yes → fullstack/
                        └─ No → web-frontend/
             └─ No → Is it a library/SDK/package?
                        └─ Yes → open-source-lib/
                        └─ No → Is it a CLI tool?
                                   └─ Yes → cli-tool/
                                   └─ No → Is it ML/data science?
                                              └─ Yes → data-science/
                                              └─ No → Is it infrastructure/DevOps?
                                                         └─ Yes → devops-infra/
                                                         └─ No → Is it a backend API?
                                                                    └─ Yes → backend-api/
                                                                    └─ No → generic/
```

## Templates

| Template | Best for | Tech stack |
|----------|----------|-----------|
| `web-frontend/` | SPAs, SSR apps | React, Next.js, Vue, Svelte |
| `backend-api/` | REST/GraphQL APIs | Express, FastAPI, Go, Rust |
| `fullstack/` | Monorepo apps | Turborepo, npm workspaces |
| `mobile/` | Mobile apps | React Native, Expo, Flutter |
| `data-science/` | ML/AI projects | Python, pandas, PyTorch |
| `devops-infra/` | Infrastructure | Terraform, Docker, K8s |
| `open-source-lib/` | Published packages | npm, PyPI, crates.io |
| `cli-tool/` | CLI applications | Node.js, Go, Rust |
| `generic/` | Everything else | Any language |

## Usage

```bash
# Option 1: Copy manually
cp claude-md-templates/web-frontend/CLAUDE.md /path/to/your/project/CLAUDE.md

# Option 2: Use the CLI
cckit init                    # Auto-detect and install
cckit add template backend-api  # Install a specific template
```

After copying, open `CLAUDE.md` and replace every `TODO: customize` section with your project's specifics.
