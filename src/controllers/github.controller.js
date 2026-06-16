import { getTopSharedRepos as v1 } from '../utils/github.service.js';
import { getTopSharedRepos as v2 } from '../utils/github.v2.service.js';

/**
 * V1 controller
 */
export async function sharedReposV1(req, reply) {
  try {
    const { repo } = req.query;

    if (!repo) {
      return reply.code(400).send({
        message: 'repo is required',
      });
    }

    const data = await v1(repo);

    return reply.send(data);
  } catch (err) {
    req.log.error({
      route: 'V1 sharedRepos',
      error: err,
    });

    return reply.code(500).send({
      message: err.message || 'Internal Server Error',
    });
  }
}

/**
 * V2 controller
 */
export async function sharedReposV2(req, reply) {
  try {
    const { repo } = req.query;

    if (!repo) {
      return reply.code(400).send({
        message: 'repo is required',
      });
    }

    const data = await v2(repo);

    return reply.send(data);
  } catch (err) {
    req.log.error({
      route: 'V2 sharedRepos',
      error: err,
    });

    return reply.code(500).send({
      message: err.message || 'Internal Server Error',
    });
  }
}
