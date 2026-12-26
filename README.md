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

The development server serves the app and live multiplayer rooms from the same origin. To deploy online play, run the Node server (`server.ts`) behind a host that supports WebSockets and serves the production `dist` directory. Players can create a private room and share its six-character code, or join a public room from the online lobby.
