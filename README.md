<h1 align="center">Clavion</h1>
<p align="center"><b>Cross-bank mule network detection</b><br>Hackday 2.0 &nbsp; · &nbsp; FIN06 &nbsp; · &nbsp; Synthetic banking data</p>
<p align="center">
  <a href="https://champion-08.github.io/CLAVION/"><strong>Admin sign in ↗</strong></a>
  &nbsp; · &nbsp; <a href="#try-it-in-one-minute">Demo walkthrough</a>
  &nbsp; · &nbsp; <a href="#run-locally">Run locally</a>
  &nbsp; · &nbsp; <a href="docs/guide.md">Field guide</a>
</p>

[![Clavion dashboard showing transfer hotspots across India and a ranked queue of eight alerts](docs/dashboard.png)](https://champion-08.github.io/CLAVION/)

**Can you spot a money mule without flagging a busy merchant?** Both can receive hundreds of payments. Clavion lets you follow where the money goes next, how quickly it moves and which connections become visible when six banks share transaction records.

## Try it in one minute

[Open Clavion](https://champion-08.github.io/CLAVION/), sign in with your demo credentials and select **Guided demo**. For an independent copy, [run locally](#run-locally).

1. **Start with Aster Bank.** Count its alerts, then advance to the combined view.
2. **Trace the loop.** Select **Trace loop** to follow six transfers across ten minutes back to the starting account.
3. **Test an intervention.** Simulate a freeze and compare how much money reaches unflagged accounts.
4. **Check a false positive.** Compare a merchant with a planted mule in **Fraud DNA**, then record a decision in **Cases**.

| Bank flows | Account network |
| :--- | :--- |
| [![Ribbons showing the value sent and received by each bank](docs/flows.png)](docs/flows.png) | [![Interactive network with the six-account loop highlighted](docs/network.png)](docs/network.png) |
| Select a ribbon to inspect the transfers behind it. | Rotate the graph and select an account to see its score and history. |

## What changes when you lower the threshold?

The baseline contains **1,014 transfers**, **252 accounts** and **9 planted mules**. On the **Evaluation** tab, move the threshold from 65 to 54 to see the trade-off.

| Threshold | Mules detected | False positives | Precision | Recall |
| ---: | ---: | ---: | ---: | ---: |
| 65 | 8 of 9 | 0 | 100% | 88.9% |
| 54 | 9 of 9 | 2 | 81.8% | 100% |

At 54, the detector catches the last mule and also flags two legitimate merchants. The [scoring rules](src/model.js) use sender diversity, originating banks, the share of funds forwarded, transfer speed and high-value chains. The planted labels let you check the results afterward.

> These numbers describe one synthetic scenario. Locations are simulated, and a risk score is a prompt for human review. The freeze simulator cannot affect real accounts.

## Run locally

Install [Node.js 24 LTS](https://nodejs.org/) and [Git](https://git-scm.com/). In a terminal run

```sh
git clone https://github.com/Champion-08/CLAVION.git
cd CLAVION
npm run setup
npm start
```

Save the generated admin password in a password manager. Open http://127.0.0.1:3000 and sign in as **admin**. Setup writes a private, ignored `.env` once. Never commit or share it. To rotate credentials, edit that file and restart. No runtime dependencies are required.

**Settings** controls the default threshold, opening view and text size. It also lets you sign out of one session or all sessions. The server expires idle sessions after 30 minutes. Open tabs check every 15 seconds. Cases and preferences remain in browser storage after sign-out. Export cases before changing device or domain. Use synthetic data only.

## Deploy with GitHub and Render

1. For server-enforced authentication, use the Node.js service. GitHub Pages runs the separate encrypted demo described below.
2. Push the project to GitHub. In Render choose New → Blueprint and connect Champion-08/CLAVION on main. Use render.yaml and set ADMIN_PASSWORD to a unique random secret of at least 16 characters. The hosted password is separate from your local one.
3. Open the assigned HTTPS URL, sign in as admin, and check that signing out returns you to the login page. Set ADMIN_USER in Render if desired. Rotate secrets through the host and restart the service.
4. Use one server instance behind HTTPS. Sessions and login throttles are in memory and reset on restart. A public repository still exposes demo source and synthetic data. Keep all real banking information out of this prototype.

## GitHub Pages sign-in

Run `node pages.cjs` locally with Node 24. On the first run, store the generated password for username `admin`. The password stays in the ignored file `.env.pages`. Never share that file or reuse a real password. Commit the generated `workspace.bin` after rebuilding. Rebuild after edits to the demo scripts or template. To rotate the demo password move `.env.pages` outside the repository and rebuild.

GitHub Pages serves a static login form. Web Crypto decrypts the demo in the tab. Refresh, inactivity or Settings → Sign out locks it. Browser-local cases remain on the device. The repository and historical builds are public. Anyone can run their own copy, and old passwords can still unlock old builds. Use synthetic data only. The Node.js service manages separate server sessions and credentials.

## Tests

With the local server running, open another terminal in this folder. Use a separate demo instance because these tests revoke all its sessions.

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
npm test
```

## Explore the code

| Directory | What you’ll find |
| --- | --- |
| [src/](src/) | Data generation, scoring, visualizations, case reviews and the rule-based Clavis assistant |
| [assets/](assets/) | Styles, map boundaries, icons, fonts and third-party licenses |
| [docs/](docs/) | [Feature guide](docs/guide.md) and screenshots |
| [tests/](tests/) | [Browser checks](docs/guide.md#browser-checks) for the investigation and evidence workflows |

Map data from [Natural Earth](https://www.naturalearthdata.com/). Typography by [Inter](assets/Inter-LICENSE) and icons by [Lucide](assets/Lucide-LICENSE).
