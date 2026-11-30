/**
 * Configuración de Firebase Realtime Database para SAT Machala SUKITO.
 * Reemplaza cada valor con las credenciales reales de tu proyecto en Firebase Console.
 */

// PEGAR ENLACE / CREDENCIALES AQUÍ: Firebase Realtime Database
const firebaseConfig = {
  apiKey: "PEGAR_AQUI_API_KEY",
  authDomain: "PEGAR_AQUI_AUTH_DOMAIN",
  databaseURL: "PEGAR_AQUI_DATABASE_URL",
  projectId: "PEGAR_AQUI_PROJECT_ID",
  storageBucket: "PEGAR_AQUI_STORAGE_BUCKET",
  messagingSenderId: "PEGAR_AQUI_MESSAGING_SENDER_ID",
  appId: "PEGAR_AQUI_APP_ID"
};

/**
 * Verifica si las credenciales ya fueron configuradas.
 * Evita errores si la página se abre antes de pegar los datos reales.
 */
function firebaseEstaConfigurado() {
  return (
    firebaseConfig.apiKey &&
    !firebaseConfig.apiKey.startsWith("PEGAR_AQUI") &&
    firebaseConfig.databaseURL &&
    !firebaseConfig.databaseURL.startsWith("PEGAR_AQUI")
  );
}