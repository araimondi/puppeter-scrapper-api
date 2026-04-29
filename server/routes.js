import helloRouter from './api/controllers/hello/hello.router.js';

export default function routes(app) {
  app.use('/api/v1/hello', helloRouter);
}
