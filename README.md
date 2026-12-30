# BigMemory guide

A short guide that connects all your AI agents to your old conversations, with [deja-vu](https://github.com/vshulcz/deja-vu). It is free, and your conversations stay on your computer.

Read it at **[bigmemory.bigbase.click](https://bigmemory.bigbase.click)**: [English](https://bigmemory.bigbase.click/), [Português](https://bigmemory.bigbase.click/pt/), [Español](https://bigmemory.bigbase.click/es/).

On a Mac, [big-memoria](https://github.com/danielvm-git/big-memoria) adds a menu bar app that checks and repairs the connections.

## Change the site

You need Node.js. There are no other dependencies.

```bash
npm test               # builds dist/ and checks the text and the links
open dist/index.html   # works without a server
```

- `content/`: the text of each language, the commands, and the list of agents
- `assets/`: style, fonts and interactions
- `build.mjs`: makes the 18 static pages
- `MISSION.md`, `RESOURCES.md`, `NOTES.md`: the format of the [teach](https://github.com/mattpocock/skills/tree/main/skills/productivity/teach) skill

If you change a text, change it in the three languages. The test fails if one is missing. A push to `main` publishes the site.

## Help wanted

- Do the steps on Windows and tell us what happened. We did not test them.
- Review the Spanish text.

## License

[MIT](LICENSE). The fonts have the SIL Open Font License: see `assets/fonts/`.
