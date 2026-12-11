import { createApp } from './app.js';
import { env } from './config/env.js';

const app = await createApp();

app.listen(env.port, () => {
  console.log(`BriefReady API running on http://localhost:${env.port} (JSON data: ${env.dataDir})`);
});
