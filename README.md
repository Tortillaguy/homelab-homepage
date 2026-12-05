# homelab-homepage

A Copland OS Enterprise theme for [Homepage](https://gethomepage.dev), the dashboard for my homelab.

**[Live demo](https://tortillaguy.github.io/homelab-homepage/)** (static copy with fake data; links are off)

![Desktop](screenshots/desktop.png)

<img src="screenshots/phone.png" width="260" alt="Phone">

## What's in it

- Indigo desktop with the Copland OS logo as wallpaper, CRT scanlines and static, and a short boot splash
- Each service group is a window
- Background services are menu-bar tray icons with status dots and flyouts (the hidden `Background` group in `services.yaml`)
- Installable as a PWA. Open WebUI opens in a full-screen frame inside the app, so the mic works

All of it is in `config/custom.css` and `config/custom.js`.

## Run it

```sh
cp .env.example .env   # set your host names
docker compose up -d   # http://127.0.0.1:3010
```

Edit `config/services.yaml` for your own services. Set the Open WebUI address at `EMBED` in `custom.js`.

## Demo

`demo/build.sh` runs Homepage with fake data and saves a static copy to `docs/`, which GitHub Pages serves.

## Credits

Copland OS is from *Serial Experiments Lain*. This is a fan theme, and the logo is a vector redraw.
Font: Share Tech Mono (OFL). Icons: [Material Design Icons](https://pictogrammers.com/library/mdi/) and [dashboard-icons](https://github.com/homarr-labs/dashboard-icons).
`docs/assets/` is Homepage's built CSS and fonts (GPL-3.0). Everything else is MIT.
