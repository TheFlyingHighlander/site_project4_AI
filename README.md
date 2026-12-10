# SITE 1101 — Retro Code-Editor Portfolio & `23.exe` Bug Arena

An interactive, retro code-editor themed personal portfolio website built with pure HTML5, CSS3, and Vanilla JavaScript (no build step or external framework required).

---

## Quick Start

### Option 1: Open directly in a browser
Double-click `index.html` (or open it via `file://`). All portfolio data is embedded in `js/data-loader.js`, so everything works offline without needing a local server.

### Option 2: Run the local server
```bash
python3 serve.py
```
This starts a local server at `http://localhost:8000/` with caching disabled and opens it in your browser.

---

## Navigating the Site

Use the **Explorer** sidebar on the left (or `[FILES]` on mobile) or the top **Editor Tabs**:

- **`index.html`** — Profile card, personal slogan, bio, social links, and featured projects preview.
- **`about.html`** — Extended bio, interests, education timeline, awards, and hobbies.
- **`projects.html`** — Project cards with `[inspect]` detail modals.
- **`terminal.sh`** (`terminal.html`) — Interactive retro bash-style terminal. Try commands like:
  - `help`, `whoami`, `ls`, `ls skills/`, `cat education.txt`, `./projects --list`, `cat awards.txt`, `ls -a`, `cat .secret.dat`, `clear`
- **`.secret.sys`** — Hidden Explorer secret button that awards bonus XP.
- **Top Bar Controls**:
  - `LVL / XP` pill — Tracks your exploration & bug-hunting XP (saved in `localStorage`).
  - `[PLAY]` — Launches the `23.exe` bug battle game directly.
  - `[THEME:DARK]` / `[THEME:LIGHT]` — Switches between dark and light editor themes.

---

## Playing `23.exe`

On your very first visit to the site, the bug-breach intro animation plays once (saved in `localStorage` and `sessionStorage` so it does not replay on every page load). You can launch the game anytime by clicking the glowing **`23.exe`** item in the Explorer or **`[PLAY]`** in the top bar.

### Controls & Skills
- **Left Click** on bugs — Direct hit (`+1` skill charge per hit).
- **`Q` (`[Q] BIG`)** — Area shockwave blast around your cursor (`280px` radius, knocks bugs back and deals damage).
- **`E` (`[E] MEGA`)** — Large strike (`480px` radius, high damage, pierces the Level 1 Boss shield).
- **`R` (`[R] ULT`)** — Screen-wide purge that damages all enemies, clears incoming `->` arrows, and heals `+30 HP`.
- **`[SKIP]`** — Exits the arena back to the site.

### Game Progression
1. **Level 1**: Fight 23 bugs (some shoot `->` arrows, groups rush with `.|` / `./` swords, and colliding bugs can merge into larger bugs), then defeat the **Level 1 Boss**.
2. **Level 2 (Full Swarm Ambush)**: All bugs surge at your cursor at once. At critical HP, **Debugger Police Bot `ISMAYIL`** arrives to freeze and patch every attacker, heal your cursor, and let you exit via **`[THANK ISMAYIL & EXIT]`**.
3. **End-Game Bug**: After the game ends, a tiny fleeing bug appears on the site, runs away from your cursor saying things like `"don't touch me"`, and opens a crying cute bug card when clicked (close with **`ESC`** or **`X`**).

### Idle Browsing Companions
- Tiny butterflies flutter around `23.exe` in the Explorer.
- While browsing normally, 3 small guide bots occasionally follow your cursor and try to lead you toward `23.exe`.

---

## Customizing Your Portfolio Data

Edit the `PORTFOLIO_DATA` object at the top of `js/data-loader.js` (profile name, bio, education, skills, hobbies, awards, projects, and bug count/facts).
