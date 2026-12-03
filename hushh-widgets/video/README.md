# Hushh kit showcase video

A 72-second, 1920×1080 video that shows how different platforms use the kit:
creator sites (TipButton), stores (CheckoutButton), wallets and chat apps
(RecipientInput + SendPanel), invoicing (InvoiceLink), prize links (ClaimLink),
and community profiles (PassportCard + NameBadge). Then it shows the script-tag
integration and ends on a wall of widgets.

The widgets in the video are the **real components** from `../src`, not
screenshots. `src/Shot.tsx` mounts each one and clicks or types into it to reach
the state being filmed. Each frame waits until that is done, so renders are
the same every time. Payments are fake callbacks, so nothing touches the network.

## Commands

```bash
cd hushh-widgets/video
npm install
npm run dev                                   # Remotion Studio: preview and scrub
npx remotion render HushhShowcase out/hushh-kit-showcase.mp4 --crf=18
npx remotion still Creators out/creators.png --frame=240   # one frame of one scene
```

Each scene can also be rendered on its own: `Intro`, `Problem`, `Creators`,
`Stores`, `Social`, `Invoices`, `Gifts`, `Communities`, `Integrate`, `Outro`.

## Layout

- `src/HushhShowcase.tsx`: scene order and transitions.
- `src/Shot.tsx`: `Shot` (scripted real widget + cursor) and `ShotTrack` (states in a row).
- `src/ui.tsx`: browser frame, platform scene layout.
- `src/scenes/*`: one file per scene.

`remotion.config.ts` points `react`, `react-dom` and `qrcode` at this folder's
`node_modules`, so the kit and Remotion share one React.
