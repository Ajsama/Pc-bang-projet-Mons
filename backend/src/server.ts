// Point de départ du back-end : démarre le serveur
import "dotenv/config";
import app from "./app.js";

const PORT = Number(process.env.PORT) || 3000;

app.listen(PORT, () => {
  console.log(`API démarrée sur http://localhost:${PORT}`);
});
