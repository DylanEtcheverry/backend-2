import app from './app.js';
import { env } from './config/config.js';

app.listen(env.port, () => {
  console.log(`Servidor activo en http://localhost:${env.port} (${env.nodeEnv})`);
});