<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/17813336-7f6e-41ef-9f3e-a38648310f79

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Run the app and WebSocket room server:
   `npm run dev`

The development server serves the app and live multiplayer rooms from the same origin. Render can start the Node server (`server.ts`) with `npm start`; it listens on `process.env.PORT` and serves the production `dist` directory with WebSocket support. The app's online connection URL is configured in `src/hooks/useOnlineSocket.ts`. Replace its placeholder `https://onrender.com` with the service-specific URL assigned by Render (for example, `https://your-service.onrender.com`) for online play to work. Players can create a private room and share its six-character code, or join a public room from the online lobby.

## Android release

Run the **Build Majlis Games Android Release** workflow from Actions or push changes to `main` to generate the `app-release.apk` artifact. The workflow builds the current repository sources, applies the Capacitor app ID `com.omer.seejagames`, generates all Android launcher icon densities from `public/assets/app-icon.svg`, and includes the native Wortise rewarded-ad bridge.

The workflow artifact is unsigned because no release keystore is configured. The build uses the supplied Google test App ID; replace it with the production Google App ID and configure release signing before publishing. Release builds use the supplied Wortise App ID and rewarded unit ID. Rewards are granted only after Wortise reports successful completion and the required consent flow finishes.
