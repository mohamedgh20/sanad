/*
  SANAD runtime configuration.

  Leave __firebase_config = null to run in local-only mode (data stays on the device).
  To enable Google sign-in + cloud sync, paste your Firebase *web app* config below.
  This config is public by design (it identifies the project, it is not a secret);
  access is protected by firestore.rules and by restricting the API key to your site
  (see README.md and SECURITY.md).
*/
window.__app_id = 'sanad-default-app';
window.__firebase_config = null;
/* Example:
window.__firebase_config = {
  apiKey: "AIza...",
  authDomain: "YOUR-PROJECT.firebaseapp.com",
  projectId: "YOUR-PROJECT",
  storageBucket: "YOUR-PROJECT.firebasestorage.app",
  messagingSenderId: "0000000000",
  appId: "1:0000000000:web:xxxxxxxx"
};
*/
