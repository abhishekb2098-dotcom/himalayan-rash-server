# Playing with friends: the game server

To race together, one of you runs a small program called the **server**. Everybody's phone connects to it. It is free, it is in this folder, and it needs nothing except Node.js. Pick one of the two ways below.

| | A. On a computer at home | B. On a web host |
| --- | --- | --- |
| Who can play | Everyone on the same Wi-Fi | Everyone, anywhere |
| Cost | Nothing | Nothing, or a few dollars a month |
| Takes | About 10 minutes | About 20 minutes |

## A. On a computer at home, same Wi-Fi

1. On the computer, install **Node.js** from https://nodejs.org (the button marked LTS; version 20 or newer). Click Next until it is done.
2. Put the whole game folder on the computer, for example on the Desktop.
3. Open a command window **in that folder**:
   - Windows: open the folder, click the address bar at the top, type `cmd`, press Enter.
   - Mac: open Terminal, type `cd ` (with a space), drag the folder into the window, press Enter.
4. Type this and press Enter:

   ```
   node server/index.mjs
   ```

5. If Windows asks about the firewall, tick **Private networks** and choose **Allow**.
6. The window now shows a line like `On your Wi-Fi: http://192.168.1.5:8080`. That number is your server's address. Yours will be different.
7. On each phone, connected to the same Wi-Fi:
   - **In the app:** Settings, Online, type `192.168.1.5:8080`. Then Play with friends.
   - **In a browser:** open `http://192.168.1.5:8080`. The game starts from there and already knows its server.
8. One player presses **Create room** and reads out the code. The others type it and press **Join**.

Leave the command window open while you play. To stop, press Ctrl and C in it.

**It does not connect?** Check that phone and computer are on the same Wi-Fi (not "Guest", and not mobile data), that the window is still open, and that the firewall allows Node.js. The address can change when the computer restarts: look at the window again.

Please do not open your home router to the internet for this. For friends in other places use way B.

## B. On a web host, for friends anywhere

A host is a company that keeps a program running and gives it a web address. These steps use Render, because it has a free plan and the settings are already in the game folder (`render.yaml`). Offers change, so check the price before you agree to anything.

1. Make a free account at https://github.com and put the game folder in a new repository. The easiest way is the GitHub Desktop program: Add local repository, then Publish. Keep it private.
2. Make an account at https://render.com and sign in with GitHub.
3. Choose **New**, then **Blueprint**, pick your repository, and press **Apply**.
4. After some minutes Render shows an address such as `https://himalayan-rash-abcd.onrender.com`.
5. Send that address to your friends. Opening it in a browser starts the game. In the app, type the same address in Settings, Online.

Good to know:

- A free server goes to sleep when nobody uses it. The first visit then takes about a minute. Open the address once before you play.
- Choose a region near you and your friends. Distance is delay.
- The game is about 70 MB. If your host limits traffic, set `SERVE_GAME` to `0`: the server then only connects players, and everyone needs the app.

**Any other host** works too if it can run Node.js or Docker and allows WebSockets (Fly.io, Railway, a small rented computer). The `Dockerfile` in the game folder does everything: `docker build -t himalayan-rash .` and `docker run -p 8080:8080 himalayan-rash`. Outside your own Wi-Fi the app and browsers only accept an encrypted address (`https://`); the hosts above provide that by themselves.

## Settings

| Variable | Normal value | Meaning |
| --- | --- | --- |
| `PORT` | 8080 | The number after the colon in the address. `node server/index.mjs 9000` does the same |
| `SERVE_GAME` | 1 | 0 leaves out the game files and only connects players |
| `TRUST_PROXY` | 0 | 1 when a host stands in front and adds `X-Forwarded-For`. Leave it at 0 at home |

`/health` answers with the number of rooms and players, for hosts that check whether a program is alive.

## What it does, for the curious

- `ws.mjs` is the WebSocket protocol, `rooms.mjs` the rooms and races, `index.mjs` the web server. There are no packages to install or keep up to date. The WebSocket part is about 40 lines because the game needs only small messages.
- A room holds ten riders, has a five-character code, and closes when everyone has gone. Someone who drops out has 30 seconds to come back to the same seat.
- Each phone rides its own bike and reports it 15 times a second. The server checks every value, throws away impossible ones and passes the rest on. It does not work out the riding itself, so it stops nonsense but not a determined cheat. Play with people you know.
- Nothing is stored. Names live in memory until the room closes. Network addresses are used only to count connections and are never written down.
- Limits: 200 rooms, 1200 connections, 24 connections and 6 rooms per address, 20 wrong codes in five minutes. They are at the top of `rooms.mjs`.

Test it with `node tests/server.cjs`.
