import { getTopSharedRepos } from '../../../utils/github.service.js';

export default async function githubRoutes(app) {
  app.get('/github/shared-repos', async (req, reply) => {
    try {
      const { repo } = req.query;

      if (!repo) {
        return reply.code(400).send({
          message: 'repo is required',
        });
      }

      const data = await getTopSharedRepos(repo);

      return reply.code(200).send({
        repo,
        results: data,
      });
    } catch (err) {
      app.log.error(err);

      return reply.code(500).send({
        message: 'GitHub service failed',
      });
    }
  });
}
