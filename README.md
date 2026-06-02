# typo

A fully client-side typing game for kids at [typo.fowler.dev](https://typo.fowler.dev).

99 levels across 11 tiers — from home row basics to speed challenges — using kid-friendly words from Pokémon, Paw Patrol, Bluey, Beyblades, Sofia the First, Dog Man, and Minecraft.

---

## Development

```bash
npm install
npm run dev       # start dev server at http://localhost:5173
npm run build     # production build → dist/
npm run preview   # preview the production build locally
```

---

## Deployment

Hosted on S3 + CloudFront via AWS CDK. Pushes to `main` deploy automatically via GitHub Actions.

### First-time infrastructure setup

The CDK stack provisions:
- Private S3 bucket (served via CloudFront OAC, not public)
- CloudFront distribution at `typo.fowler.dev`
- ACM certificate (DNS-validated, auto-created in `us-east-1`)
- Route 53 A record in the existing `fowler.dev` hosted zone
- IAM user (`typo.fowler.dev-github-actions`) for CI/CD

**Prerequisites:** AWS CLI configured, CDK bootstrapped in your account.

```bash
cd infra
npm install
npx cdk bootstrap   # only needed once per account/region
npx cdk deploy
```

Note the outputs printed at the end — you'll need them for GitHub secrets:

```
TypoStack.BucketName            = typo-fowler-dev-<account-id>-site
TypoStack.DistributionId        = EXAMPLEID123
TypoStack.DistributionDomainName = d1234abcd.cloudfront.net
TypoStack.DeployUserName        = typo.fowler.dev-github-actions
```

> **Region note:** The ACM certificate must be in `us-east-1` (CloudFront requirement).
> Deploy with `us-east-1` as your default region, or set it explicitly:
> ```bash
> AWS_DEFAULT_REGION=us-east-1 npx cdk deploy
> ```

### Create IAM access keys for CI/CD

After deploying, create access keys for the deploy user:

```bash
aws iam create-access-key --user-name typo.fowler.dev-github-actions
```

### GitHub secrets

Add the following secrets to this repo (Settings → Secrets → Actions):

| Secret | Value |
|---|---|
| `AWS_ACCESS_KEY_ID` | From the access key created above |
| `AWS_SECRET_ACCESS_KEY` | From the access key created above |
| `S3_BUCKET_NAME` | From `TypoStack.BucketName` output |
| `CLOUDFRONT_DISTRIBUTION_ID` | From `TypoStack.DistributionId` output |

### Subsequent deploys

Push to `main` — the workflow in `.github/workflows/deploy.yml` will:

1. `npm ci` — install dependencies
2. `npm run build` — Vite production build → `dist/`
3. `aws s3 sync ./dist/ s3://<bucket>/ --delete` — sync to S3
4. `aws cloudfront create-invalidation --paths "/*"` — bust the CDN cache

### Manual deploy

```bash
npm run build
aws s3 sync ./dist/ s3://<S3_BUCKET_NAME>/ --delete
aws cloudfront create-invalidation \
  --distribution-id <CLOUDFRONT_DISTRIBUTION_ID> \
  --paths "/*"
```

### Tear down infrastructure

```bash
cd infra
npx cdk destroy
```

---

## Project structure

```
typing/
├── index.html                    # Vite entry point
├── src/
│   ├── main.js                   # creates Game instance
│   ├── game.js                   # state machine, rendering, input handling
│   ├── levels.js                 # 99 level definitions + word pools
│   └── style.css                 # Tailwind + DaisyUI + character animations
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── .github/
│   └── workflows/
│       └── deploy.yml            # CI/CD pipeline
└── infra/                        # AWS CDK stack (TypeScript)
    ├── bin/typo-infra.ts
    ├── lib/typo-stack.ts
    ├── cdk.json
    ├── tsconfig.json
    └── package.json
```

---

## Game design

### 99 levels across 11 tiers

| Tier | Levels | Focus | New keys |
|---|---|---|---|
| 1 | 1–9 | Home row | `a s d f g h j k l` |
| 2 | 10–18 | Top row | `+ q w e r t y u i o p` |
| 3 | 19–27 | Full alphabet | `+ z x c v b n m` |
| 4 | 28–36 | Short franchise words | all lowercase |
| 5 | 37–45 | Medium franchise words | all lowercase |
| 6 | 46–54 | Long franchise names | all lowercase |
| 7 | 55–63 | Numbers | `+ 0–9` |
| 8 | 64–72 | Capitals | `+ Shift` |
| 9 | 73–81 | Punctuation | `+ . , ! ? '` |
| 10 | 82–90 | Full sentences | everything |
| 11 | 91–99 | Speed challenges | everything |

Within each tier, word count and WPM target scale up across the 9 levels.

### Mechanics

- **Wrong key** — character highlights red, cursor stays; must type the correct key to advance
- **Backspace** — moves cursor back one character, no accuracy penalty
- **WPM** — `(correct characters ÷ 5) ÷ elapsed minutes`, updates every 500ms
- **Accuracy** — `correct keystrokes ÷ (correct + wrong) × 100`
- **Stars** — 1★ finish, 2★ ≥80% accuracy, 3★ ≥95% accuracy + met WPM target
- Progress resets on page refresh — no account or storage needed

### Tech stack

- **Vite** — build tooling
- **Tailwind CSS + DaisyUI** — styling and components
- **JetBrains Mono** — typing text font
- **Vanilla JS** — no framework
- **AWS S3 + CloudFront** — hosting
- **AWS CDK v2 (TypeScript)** — infrastructure as code
