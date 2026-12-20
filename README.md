<h1 align="center">CLAVION</h1>
<p align="center"><strong>Cross-bank mule network detection</strong><br>Hackday 2.0 · FIN06 · The Alchemists 💻✨</p>
<p align="center"><a href="https://champion-08.github.io/CLAVION/"><strong>Open live demo ↗</strong></a> · <a href="#investigate-a-case">Walkthrough</a> · <a href="#run-locally">Local setup</a> · <a href="docs/guide.md">Field guide</a></p>

## Judge sign-in

[Open Clavion](https://champion-08.github.io/CLAVION/), enter the credentials below, then select **Guided demo**. No installation is required.

| Username | Password |
| --- | --- |
| `admin` | `_pYW0rpeCnlhW3wMQa3D0DxZdZ7iI4Ww` |

Copy the entire password, including the first underscore. These temporary credentials are public and work only with the GitHub Pages demo. Use fictional data only.

## Investigate a case

**Which account deserves a closer look?** A busy merchant and a money mule can both receive payments from dozens of people. Clavion follows the next transfers to show how quickly funds move, which banks they cross and whether they return to the sender.

[![Clavion dashboard showing the transfer heatmap and ranked alerts](docs/dashboard.png)](https://champion-08.github.io/CLAVION/)

1. **Compare bank views.** In the baseline scenario at the end of the day, Aster Bank sees one alert. Select all six banks to see eight.
2. **Trace the loop.** In the guided demo, select **Trace loop**. Follow six transfers that return to the starting account in ten minutes.
3. **Inspect the evidence.** Select **AC-3416** and ask **Clavis** why it scored 98. Compare its activity with a merchant in **Fraud DNA**.
4. **Record a decision.** Open **Cases**, review the transfers and document whether you would monitor, escalate or clear the alert. Export your review before clearing browser data.

| Flows | 3D network |
| --- | --- |
| [![Transfer amounts between banks](docs/flows.png)](docs/flows.png) | [![Connected accounts with a highlighted loop](docs/network.png)](docs/network.png) |
| Select a ribbon to inspect its underlying transfers. | Rotate the graph and select an account to inspect its connections. |

## Would you flag two merchants to find one more mule?

Open **Evaluation** with all banks selected. Change the threshold from **65** to **54**. The baseline has 252 accounts, 1,014 transfers and nine planted mules.

| Threshold | Mules detected | False positives | Precision | Recall |
| ---: | ---: | ---: | ---: | ---: |
| 65 | 8 of 9 | 0 | 100% | 88.9% |
| 54 | 9 of 9 | 2 | 81.8% | 100% |

The lower threshold catches the ninth mule and adds two legitimate merchants to the review queue. These results apply to one synthetic scenario. A high score prompts investigation and does not establish fraud.

## How Clavion works

Each account is a node. Each transfer links a sender to a recipient and carries an amount and a timestamp. The [scoring rules](src/model.js) examine sender diversity, originating banks, the share of funds forwarded, transfer speed and high-value chains. [Clavis](src/clavis.js) explains the current selection using local rules.

**Settings** saves the default threshold, opening view and text size in your browser. Case notes also stay on the device. Simulated interventions cannot affect real accounts.

## Run locally

Install [Node.js 24 LTS](https://nodejs.org/) and [Git](https://git-scm.com/), then run these commands in a terminal.

```sh
git clone https://github.com/Champion-08/CLAVION.git
cd CLAVION
npm run setup
npm start
```

Open [127.0.0.1:3000](http://127.0.0.1:3000/) and sign in as `admin` with the **local password printed by setup**. Setup preserves an existing `.env`. Keep that file private. The Node.js server checks sessions on protected requests and expires them after 30 minutes of inactivity.

<details>
<summary><strong>Deployment and password rotation</strong></summary>

### GitHub Pages

Pages publishes from the root of `main`. The browser unlocks `workspace.bin` locally. Refreshing, signing out or leaving the demo idle for 30 minutes locks the tab. Anyone with the published credentials can open the demo.

After judging, remove the credential table and sign-in instructions, move `.env.pages` outside the repository and run `node pages.cjs` to generate a new password and rebuild the workspace. Save the new password privately. Commit the updated README and `workspace.bin` together. Never commit `.env.pages`. Older builds and passwords remain in Git history.

### Node.js hosting

For server-managed sessions, connect the repository to a Render Blueprint using [render.yaml](render.yaml). Set a unique private `ADMIN_PASSWORD` of at least 16 characters. Use HTTPS and one instance. Sessions and login throttles reset on restart.

</details>

<details>
<summary><strong>Run browser tests</strong></summary>

Start a separate local test instance with `npm start`. The tests revoke all sessions on that instance. In another terminal in the same folder, run

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
npm test
```

The [browser tests](tests/) cover authentication, preferences, case reviews, flows and Clavis.

</details>

## The Alchemists 💻✨

**Meet Kotecha** · Team leader<br>
**Nensi Gohel** · Team member

Map data from [Natural Earth](https://www.naturalearthdata.com/). Typography by [Inter](assets/Inter-LICENSE) and icons by [Lucide](assets/Lucide-LICENSE).
