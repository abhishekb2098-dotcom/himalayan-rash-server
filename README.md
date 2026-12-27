# Road Rash: India Unleashed server

Lets up to 10 friends race together (version 5 of the game). It needs only Node.js 20 or newer; there is nothing to install.

## Put it online with Render

New, Web Service, choose this repository, then:

| Setting | Value |
| --- | --- |
| Language | Node |
| Build Command | `true` |
| Start Command | `node server/index.mjs` |
| Instance Type | Free |
| `SERVE_GAME` | `0` |
| `TRUST_PROXY` | `1` |

Or choose New, Blueprint: `render.yaml` holds the same settings.

In the game, open Settings, Online and type the address Render gives you. Then tap Play with friends.
A free server sleeps when nobody uses it, so open its address in a browser about a minute before you play.

## Run it at home, same Wi-Fi

See `START-HERE.txt`. More details are in `server/README.md`.
