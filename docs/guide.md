# Clavion field guide

[Back to the project](../README.md) · [Open Clavion](https://champion-08.github.io/CLAVION/)

## 60-second demo
1. Rotate the network. Select a bank to show how the central six-account loop crosses institutions. Arrows are represented by moving particles. Layout and loop emphasis are curated for this fixture.
2. Click AC-3416 and follow its transfers. Compare the signals with merchant AC-4135 using Transactions.
3. In Evaluation move from 65 to 54. Recall rises from 8/9 to 9/9 while two legitimate merchants are flagged. Export the report for review.

## Method
`src/model.js` generates a repeatable day of transfers. Five rules score distinct senders, origin banks, forwarded fraction, rapid outflow and high-value chains. Chain points scale by one per ₹13,500 of outgoing volume up to 24. Labels are used for comparison only. The graph consolidates repeated directed edges. Outflow is gross and may count circulating funds more than once. These simulated results do not establish real-world performance. Treat alerts as leads for human review.

## Interactive investigation
Select Circular transfers, press Replay and wait for the automatic first alert. Resume or drag to the end. Select a bank to limit evidence to transfers touching that bank, then return to Consortium. Compare the two visibility settings at the same time and threshold. Nodes are positioned by scenario, with scores recomputed from visible edges. Use the expand icon for presentation mode. Drag to rotate, scroll to zoom, or switch to 2D. WebGL draws the spheres when available with a Canvas fallback.

Generate creates a new amount for the selected scenario. Original network restores the seeded fixture. Fraud DNA compares two visible accounts. Containment simulates blocking one account from the start of the period, with observed scores held constant. Clavis uses local rules to answer questions by ID, amount or connectivity. It never sends records to an external service. Chronological traces are hypotheses. The synthetic evaluation cannot predict performance on bank data.

## Guided demo and case review
Select Guided demo from the network page. Each Next button restores a prepared baseline snapshot. Review the single-bank evidence, trace a chronological six-hop loop, simulate a freeze, compare a merchant with a flagged account, then record a review. The local review log supports Escalate, Monitor and Clear. Cases stores a snapshot of the evidence at decision time, independently of the current scenario. Export the JSON bundle from Cases. Use only simulated notes. Browser storage is local and can be cleared.

The ledger includes illustrative payment rails assigned from amount and synthetic transaction references unique within each scenario. Search by channel, reference, bank or account. These fields do not affect detection scores.

## Geographic and bank views
The heatmap assigns each account a stable simulated city. Heat represents originating rupees, normalized to the busiest visible city. Halos are illustrative and do not estimate risk in surrounding areas. Flagged outflow includes only transfers sent by accounts meeting the current threshold. Animated paths show the largest intercity routes by value, capped at 17. Amber routes include at least one flagged sender. Select an origin or path to inspect the underlying transfers.

Flows is a directed Sankey diagram. Each transfer contributes its value once to its origin and destination bank pair, including same-bank transfers. Choose a ribbon to open its ledger. The 3D network uses curved paths and particles to show direction.

Map boundaries adapted from Natural Earth, 1:50m Admin 0 Countries and Admin 1 States and Provinces, public domain (naturalearthdata.com). Boundaries are illustrative. No actual customer locations or banking records are used.

## Simulation and case workspace
Start simulation creates an in-memory baseline session at 13:30 IST. Every 2.1 seconds the clock advances one minute. Each batch includes synthetic merchant activity plus a transfer in a six-sender collection and forwarding pattern. The status strip lists recent records. Investigating a record pauses the stream to keep evidence stable. Resume simulation continues the session. End session restores the baseline. Sessions end at 23:59 IST. Reloading clears unsaved session activity.

Cases → New case lets you select a visible account. Follow a transfer and use Back to retain a review draft. Save review captures the decision and underlying evidence. Search by account, case ID, bank or rationale. Update decision retains prior notes and the original transfers. Cases are stored per browser and origin. Export before switching browsers, moving to another URL, or clearing storage. If browser storage fails, export before leaving the session.

## Browser checks
For development, serve this directory at http://127.0.0.1:3000 with a static HTTP server. Install Playwright and Chromium for testing. Run node tests/regress.cjs and node tests/edge.cjs. Set CHROMIUM to an installed Chromium executable to use it instead of Playwright's bundled browser. Tests use isolated contexts. No browser packages are required to run the demo.

## Clavis and flow filters
Clavis runs in the browser without a model service or API key. It uses rules to answer supported questions about the current time and bank scope. Examples include “Why was AC-3416 flagged?”, “Show its transactions”, “Which bank received the most?”, “Aster Bank to Orbit Bank” and “Trace ₹1.5 lakh”. Traces follow chronological debits and cannot establish ownership of funds.

Flows offers all transfers, cross-bank only and flagged senders. This additional filter is local to the diagram. Clavis uses the broader dashboard snapshot unless you specify a narrower query. Select Routes to inspect a thin connection by name. Run node tests/flows.cjs with the browser test setup above.

## Run locally
Clone the repository once and enter the project directory.

```sh
git clone https://github.com/Champion-08/CLAVION.git
cd CLAVION
```

Open index.html directly or serve it locally with Python 3.

- Windows — `py -m http.server 3000 --bind 127.0.0.1`
- macOS or Linux — `python3 -m http.server 3000 --bind 127.0.0.1`

Visit http://127.0.0.1:3000 and select Guided demo. Stop the server with Ctrl+C. Use the same address each time to keep access to browser-local cases. No build step, database or API key is required.
