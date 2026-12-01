# Home Row Defenders

A typing game that teaches touch typing: type the text on each alien before it lands.
It is the pilot for a series of small learning games for skills that are usually frustrating to
learn.

## Run locally

```
npm install
npm run dev
```

Then open http://127.0.0.1:5173.

## Run the production build

```
npm run build
npm start
```

Then open http://127.0.0.1:3000.

## Environments

| Environment | Branch    | How it is deployed                    |
| ----------- | --------- | ------------------------------------- |
| QA          | `develop` | Automatically, by `Deploy QA` actions |
| Production  | `main`    | Not set up yet                        |

## Layout

| Path                 | Content                                          |
| -------------------- | ------------------------------------------------ |
| `client/src/data/`   | Keyboard, words and stage definitions            |
| `client/src/core/`   | Levels, text generation, statistics, saved state |
| `client/src/game/`   | Game engine and the running game                 |
| `client/src/render/` | Canvas drawing                                   |
| `client/src/ui/`     | Menu screens and keyboard input                  |
| `server/`            | Node server: serves the game, health and version |
| `.railway/`          | Railway infrastructure definition                |
| `tests/`             | Unit, integration, end-to-end and smoke tests    |

The original single-file game is kept under the tag `v0-original`.

## Development

See [CONTRIBUTING.md](CONTRIBUTING.md) for branches, checks and tests.

All rights reserved.
