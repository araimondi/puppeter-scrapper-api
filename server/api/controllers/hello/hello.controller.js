import { scrapeTitle } from '../../services/hello/hello.service.js';

export async function scrape(req, res, next) {
  try {
    const { url } = req.body;
    const result = await scrapeTitle(url);
    res.json(result);
  } catch (err) {
    next(err);
  }
}
