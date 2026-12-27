# Gym tracker

A personal gym tracker for iPhone. It runs as one Cloudflare Worker, with all data in one Durable Object.

**Status:** stage 1, the rest alert test. Workout logging comes next.

## Set up

1. In the Cloudflare dashboard, open Workers & Pages, create an application and import this repository.
   Keep the name `gym-tracker`. Deploy command: `npx wrangler deploy`. No build command is needed.
2. After the first deploy, open the Worker's Settings, then Variables and Secrets.
   Add a **Secret** named `PASSPHRASE` with at least 12 characters, and deploy.
3. On the iPhone, open the Worker's address in Safari. Tap Share, then Add to Home Screen.
4. Open Gym from the home screen, sign in and allow notifications.

Notification keys are created automatically and stored in the Durable Object. Changing `PASSPHRASE` signs out every device.

## Develop

    npm install
    npx wrangler dev --var "PASSPHRASE:a long local passphrase"
    npm test
