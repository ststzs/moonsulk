# Moonsulk

A period tracker with a grumpy moon. *All the drama. None of the data.*

Moonsulk pairs cycle tracking with moon phases and playful astrology. The moon hides under its blanket as your cycle goes on, and has something to say about it every day.

**Status:** early. This repository holds a clickable web prototype. The Android app is not built yet.

## Try the prototype

```sh
node prototype/build.js              # writes prototype/moonsulk.html, open it in a browser
node --test prototype/engine.test.js # runs the tests
```

- `prototype/engine.js`: moon phases, signs, Mercury retrograde and cycle estimates, computed offline
- `prototype/scene.js`: the moon, blanket and sky, drawn in one WebGL shader
- `prototype/lines.js`: everything the moon says, plus the short facts about cycle phases
- `prototype/icons.js`: mood and symptom icons
- `prototype/app.js`, `prototype/index.html`: the interface

The prototype keeps its data in your browser and loads its fonts from Google Fonts.

## Plan

- [x] Clickable prototype
- [ ] Android app in Kotlin and Jetpack Compose, with no internet permission
- [ ] App lock, encrypted backup, discreet notifications
- [ ] Sulk card shared as an image
- [ ] F-Droid release

## Good to know

Dates and cycle phases are estimates from what you log, and the hormone curve is a textbook pattern, not a measurement. They are not birth control or medical advice. The astrology is for fun and never affects the estimates.

## License

GPL-3.0, see [LICENSE](LICENSE).
