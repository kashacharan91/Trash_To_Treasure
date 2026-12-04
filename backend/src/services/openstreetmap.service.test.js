const { findNearbyCenters } = require('./openstreetmap.service');

const originalFetch = global.fetch;

function createResponse(body, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: async () => body,
  };
}

function geocodeResponse() {
  return createResponse(JSON.stringify([{ lat: '18.52', lon: '73.85' }]));
}

describe('findNearbyCenters', () => {
  beforeEach(() => {
    global.fetch = jest.fn();
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  test('tries the next Overpass endpoint when a successful response contains XML', async () => {
    global.fetch
      .mockResolvedValueOnce(geocodeResponse())
      .mockResolvedValueOnce(createResponse('<?xml version="1.0"?><error/>'))
      .mockResolvedValueOnce(createResponse(JSON.stringify({ elements: [] })));

    const result = await findNearbyCenters('Pune fallback test');

    expect(result.centers).toEqual([]);
    expect(global.fetch).toHaveBeenCalledTimes(3);
  });

  test('returns a clear error instead of exposing an XML parse error when both endpoints fail', async () => {
    global.fetch
      .mockResolvedValueOnce(geocodeResponse())
      .mockResolvedValueOnce(createResponse('<?xml version="1.0"?><error/>'))
      .mockResolvedValueOnce(createResponse('<?xml version="1.0"?><error/>'));

    await expect(findNearbyCenters('Pune unavailable test'))
      .rejects.toThrow('OpenStreetMap search returned an unexpected response. Please try again shortly.');
  });
});
