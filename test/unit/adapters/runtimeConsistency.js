import assert from 'assert';
import axios from '../../../index.js';

describe('runtime option consistency', function () {
  it('uses own absolute URL defaults', async function () {
    var client = axios.create({ baseURL: 'http://base.example.invalid/api/' });
    var adapter = function (config) {
      return Promise.resolve({
        data: client.getUri(config),
        status: 200,
        headers: {},
        config: config,
      });
    };
    Object.defineProperty(Object.prototype, 'allowAbsoluteUrls', {
      configurable: true,
      writable: true,
      value: false,
    });
    try {
      var response = await client.get('http://other.example.invalid/resource', {
        adapter: adapter,
      });
      assert.strictEqual(response.data, 'http://other.example.invalid/resource');
      var explicit = await client.get('http://other.example.invalid/resource', {
        adapter: adapter,
        allowAbsoluteUrls: false,
      });
      assert.strictEqual(
        explicit.data,
        'http://base.example.invalid/api/http://other.example.invalid/resource'
      );
    } finally {
      delete Object.prototype.allowAbsoluteUrls;
    }
  });
});
