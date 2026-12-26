const { expect } = require('@playwright/test');

async function expectWheelPaper(svg) {
  const grain = await svg.evaluate((wheel) => {
    const layer = getComputedStyle(wheel.parentElement, '::after');
    const tile = getComputedStyle(wheel.closest('[data-paper]') || document.body).backgroundImage;

    return {
      aligned: layer.backgroundImage === [tile, tile].join(', '),
      blend: layer.mixBlendMode,
      events: layer.pointerEvents,
      mask: layer.maskImage,
    };
  });
  expect(grain).toMatchObject({ aligned: true, blend: 'luminosity', events: 'none' });
  expect(grain.mask).toContain('radial-gradient');
}

module.exports = { expectWheelPaper };
