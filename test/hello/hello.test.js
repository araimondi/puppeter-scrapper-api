import { expect } from 'chai';
import { scrapeTitle } from '../../server/api/services/hello/hello.service.js';

describe('hello.service', () => {
  it('returns the title of a public page', async () => {
    const result = await scrapeTitle('https://example.com');
    expect(result).to.have.property('url', 'https://example.com');
    expect(result).to.have.property('title').that.is.a('string').and.not.empty;
  }).timeout(30000);
});
