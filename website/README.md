# Zeleste website

Run `zig build web` from the Zeleste root to build the ROM and assemble a
publishable static site in `zig-out/website/`. Run `task web:serve` to build and
serve the site at `http://127.0.0.1:8000/`, or pass `PORT=8001` to change the port.

The ROM uses Zig 0.17.0. Zaza is pinned in `web-build/build.zig.zon` and uses
Zig 0.16.0. With anyzig, the build selects both versions automatically.
With separate installations, run `zig build web -Dweb-zig=/path/to/zig-0.16.0`
using Zig 0.17.0.

To publish a new ROM, run the build locally from the Zeleste root and copy its
runtime files into the directory tracked for Pages:

```sh
zig build web
mkdir -p website-runtime
cp -R zig-out/website/roms zig-out/website/web website-runtime/
```

Commit and push the updated `website-runtime/` files. The workflow packages
them with the static files in `website/`. Set the repository's Pages source
to **GitHub Actions**.

`index.html`, `player.mjs`, and the images are the site sources. The build installs the current Zeleste ROM and Zaza's generated WebAssembly, JavaScript module,
and BIOS notices. Upload the contents of `zig-out/website/` to a static host.
The browser fetches the ROM from the same site and stores battery saves locally
for that origin. The page works under a URL subdirectory.
