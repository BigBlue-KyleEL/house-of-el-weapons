# House of EL - weapon feedback site

Static site for GitHub Pages: the members' weapons on the landing page; each weapon page lists its moves and embeds the
Google Form (weapon filled in). Answers land in Kyle's Google Sheet.

- `weapons.json` + the generator in the session notes built `index.html` and the five weapon pages
- `form-config.js` + `feedback.js`: the site's own notes box on each weapon page; it posts weapon, owner and note to the Google Form (entry IDs in form-config.js), answers land in Kyle's Sheet
- `img/`: renders of the in-game models (tools/weapons in the plugin repo)
- `models/` + `weapon3d.js`: the in-game Bedrock models (from HEL-Weapons.mcpack: weapon bone only) drawn in 3D on the landing page with three.js; the `img/` picture shows if 3D can't load
