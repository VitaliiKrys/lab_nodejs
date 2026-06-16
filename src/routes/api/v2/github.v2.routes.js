import { sharedReposV2 } from '../../../controllers/github.controller.js';

export default async function (app) {
  app.get('/github/shared-repos', sharedReposV2);
}
