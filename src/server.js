import app from './app.js';
import { env } from './config/config.js';
import mongoose from 'mongoose';
import User from './models/User.js';

if (!env.mongoUrl) {
  throw new Error('La variable de entorno MONGO_URL es obligatoria');
}

await mongoose.connect(env.mongoUrl);
await User.init();

app.listen(env.port, () => {
  console.log(`Servidor activo en http://localhost:${env.port} (${env.nodeEnv})`);
});