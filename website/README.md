# Zeleste website

Run `zig build web` from the Zeleste root to build the ROM and assemble a
publishable static site in `zig-out/website/`. Run `task web:serve` to build and
serve the site at `http://127.0.0.1:8000/`, or pass `PORT=8001` to change the port.

Zeleste declares Zaza in `build.zig.zon`. It currently points to a development
checkout at `../../zaza`. The website step installs the dependency's named
`web` output. Zig builds the WASM and collects the JavaScript module and BIOS
notices as part of the same build graph. When the web output is published,
the manifest can use a pinned Zaza URL and package hash.

`index.html`, `player.mjs`, and the images are the site sources. The build installs the current Zeleste ROM and Zaza's generated WebAssembly, JavaScript module,
and BIOS notices. Upload the contents of `zig-out/website/` to a static host.
The browser fetches the ROM from the same site and stores battery saves locally
for that origin. The page works under a URL subdirectory.
