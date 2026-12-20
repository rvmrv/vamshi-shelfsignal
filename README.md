# ShelfSignal · Inventory & reorder alerts

[Open the app](https://vamshi-shelfsignal.vercel.app) · [M.R. Vamshi](https://github.com/rvmrv)

Receive stock, record usage and see what to reorder before the next delivery.

Receive a new item to start. Each item starts with a reorder threshold of 5 units. Set threshold replaces that value. Reorder recommendations aim for twice the threshold.

## Design

The [domain logic](dist/model.mjs) and [browser controls](dist/app.mjs) are separate ES modules. Web Locks serialize local updates, localStorage persists entries and storage events refresh other tabs in the same browser profile. The print view can be saved as a PDF. No third-party scripts, cookies, network API or account setup.

## Run and test

Use a current browser, Node.js 24 for the tests and Python 3 for the static server.

    node --test tests/workflow.test.mjs
    python -m http.server 8080 --directory dist --bind 127.0.0.1

Visit http://127.0.0.1:8080 and open a second tab. Deploy dist to an HTTPS static host.

## Boundaries

This is an independent AI-assisted, single-browser project. Anyone with this browser profile can access or edit saved entries. There is no server, backup, user authentication or cross-device collaboration. Use non-sensitive data. Reset restores the initial state.

## Practical walkthrough

Select a low-stock item to prepare a receipt. Confirm only when stock arrives. Export the current report and state to JSON.
