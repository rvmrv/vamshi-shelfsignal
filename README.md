# ShelfSignal · Inventory & reorder alerts

[Open the app](https://vamshi-shelfsignal.vercel.app) · [M.R. Vamshi](https://github.com/rvmrv)

Receive stock, record usage and see what to reorder before the next delivery.

Receive a new item to start. Each item starts with a reorder threshold of 5 units. Set threshold replaces that value. Reorder recommendations aim for twice the threshold.

## Shared workspaces

Select **Start shared workspace**. Local records remain in this browser. A fresh online workspace has an owner, editor and read-only viewer link. Copy only the appropriate role link. Renew links to invalidate both shared roles. Export data before ending the session.

The HTTPS client polls every five seconds in an active tab. [Server-side validation](https://github.com/rvmrv/vamshi-quotescale/blob/main/lib/team.mjs) runs on the portfolio backend with isolated PostgreSQL records. The server accepts this workspace type only from the configured portfolio origin. Shared workspaces expire after 24 hours. The limit is 300 actions. Anyone with a role link can act as that role. Use sample data only.

## Local mode

The [domain logic](dist/model.mjs) and [browser controls](dist/app.mjs) are separate ES modules. Web Locks serialize local updates, localStorage persists entries and storage events refresh other tabs in the same browser profile. The print view can be saved as a PDF. Local mode needs no external service.

## Run and test

Use a current browser, Node.js 24 for the tests and Python 3 for the static server.

    node --test tests/workflow.test.mjs
    python -m http.server 8080 --directory dist --bind 127.0.0.1

Visit http://127.0.0.1:8080 and open a second tab. This serves only the local interface.

## Boundaries

Independent AI-assisted demonstration. Use fictional data. The local workspace is accessible to anyone using this browser profile. Shared access is based on possession of short-lived links. It does not establish a verified identity.

## Practical walkthrough

Select a low-stock item to prepare a receipt. Confirm only when stock arrives. Export the current report and state to JSON.

## Continuous checks

[Verification runs](https://github.com/rvmrv/vamshi-shelfsignal/actions/workflows/verify.yml) test this repository on changes and check the public deployment daily.
