<h1 align="center">Clavion</h1>
<p align="center"><b>Cross-bank mule network detection</b><br>Hackday 2.0 &nbsp; · &nbsp; FIN06 &nbsp; · &nbsp; Synthetic banking data</p>
<p align="center">
  <a href="https://champion-08.github.io/CLAVION/"><strong>Launch the live demo ↗</strong></a>
  &nbsp; · &nbsp; <a href="#try-it-in-one-minute">Demo walkthrough</a>
  &nbsp; · &nbsp; <a href="#run-locally">Run locally</a>
  &nbsp; · &nbsp; <a href="docs/guide.md">Field guide</a>
</p>

[![Clavion dashboard showing transfer hotspots across India and a ranked queue of eight alerts](docs/dashboard.png)](https://champion-08.github.io/CLAVION/)

**Can you spot a money mule without flagging a busy merchant?** Both can receive hundreds of payments. Clavion lets you follow where the money goes next, how quickly it moves and which connections become visible when six banks share transaction records.

## Try it in one minute

Open the [live demo](https://champion-08.github.io/CLAVION/) and select **Guided demo**.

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

Open `index.html` in a browser for an offline demo. All assets ship with the project. No API key, build step or database is required.

For a local server, clone the project and run Python 3 from the repository root.

```sh
git clone https://github.com/Champion-08/CLAVION.git
cd CLAVION
python3 -m http.server 3000 --bind 127.0.0.1
```

On Windows, use `py` in place of `python3`. Open [127.0.0.1:3000](http://127.0.0.1:3000/). Cases stay in the browser for that address. Export them before switching devices or clearing site data.

## Explore the code

| Directory | What you’ll find |
| --- | --- |
| [src/](src/) | Data generation, scoring, visualizations, case reviews and the rule-based Clavis assistant |
| [assets/](assets/) | Styles, map boundaries, icons, fonts and third-party licenses |
| [docs/](docs/) | [Feature guide](docs/guide.md) and screenshots |
| [tests/](tests/) | [Browser checks](docs/guide.md#browser-checks) for the investigation and evidence workflows |

Map data from [Natural Earth](https://www.naturalearthdata.com/). Typography by [Inter](assets/Inter-LICENSE) and icons by [Lucide](assets/Lucide-LICENSE).
