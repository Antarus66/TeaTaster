const { pattern } = require('#browser/shared/api/protocol.js');

// Existing gallery journeys need a stable release decision in either environment.
async function enableStyles(page) {
  await page.route(pattern('session/'), async (route) => {
    if (route.request().method() !== 'GET') return route.fallback();

    const response = await route.fetch();

    if (!response.ok()) return route.fulfill({ response });

    const json = await response.json();
    json.data.feature_flags.tasting_styles = true;
    return route.fulfill({ response, json });
  });
}

module.exports = { enableStyles };
