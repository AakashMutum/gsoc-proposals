# gsoc-proposals

Search accepted Google Summer of Code proposals by organisation, year and skill.

**https://aakashmutum.github.io/gsoc-proposals/**

Each result links to the proposal where it was published. This repo keeps no copies of them.

## Where the list comes from

Public archives and organisation wikis on GitHub. Every entry names its source in `data/proposals.json`.

- "On Google's list" means the project and contributor were matched to the public [GSoC archive](https://summerofcode.withgoogle.com/archive).
- The rest are listed as accepted by the archive they come from.
- Proposals marked as rejected are left out.
- Skills are picked from the words used in each proposal, so some will be off.
- Oppia and SymPy publish most of their proposals, so they show up more than other organisations.

## Add, fix or remove an entry

Edit `data/proposals.json` and open a pull request. One proposal per line:

```json
{"title": "", "name": "", "org": "", "year": 2026, "skills": [], "url": "", "official": null, "source": ""}
```

`official` is the project's page on summerofcode.withgoogle.com, or `null`. If a proposal is yours and you want it gone, open an issue and it will be removed.

## Run it

No build step and nothing to install.

```
npm start   # http://localhost:8000
npm test    # needs Node 20 or later
```

## Licence

The code is MIT. The proposals belong to the people who wrote them. Not affiliated with Google.
