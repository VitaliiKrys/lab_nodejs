import { findAll } from '../repositories/item.repository.js';
import { itemEvents } from '../events/item.events.js';

export default async function wsRoutes(app) {
  const clients = new Set();

  app.get('/ws/items', { websocket: true }, async (socket) => {
    clients.add(socket);

    const items = await findAll();

    socket.send(
      JSON.stringify({
        event: 'init',
        data: items,
      }),
    );

    socket.on('close', () => {
      clients.delete(socket);
    });
  });

  function broadcast(message) {
    const data = JSON.stringify(message);

    for (const client of clients) {
      client.send(data);
    }
  }

  itemEvents.on('created', (item) => {
    broadcast({
      event: 'created',
      data: item,
    });
  });

  itemEvents.on('updated', (item) => {
    broadcast({
      event: 'updated',
      data: item,
    });
  });

  itemEvents.on('deleted', (payload) => {
    broadcast({
      event: 'deleted',
      id: payload.id,
    });
  });
}
