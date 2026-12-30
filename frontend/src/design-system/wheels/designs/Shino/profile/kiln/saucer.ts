import { CanvasTexture, LatheGeometry, Mesh, SRGBColorSpace, Vector2, type Texture } from 'three';
import { glaze } from '@/design-system/wheels/designs/Shino/profile/kiln/glaze';

// A cross section from the recessed underside through the foot ring,
// curved wall and rolled lip, then back down into the shallow well.
const profile = [
  [0, -19],
  [98, -19],
  [107, -22],
  [110, -29],
  [112, -39],
  [115, -42],
  [129, -42],
  [132, -40],
  [135, -31],
  [138, -27],
  [148, -26],
  [178, -26],
  [206, -24],
  [234, -21],
  [262, -16],
  [284, -10],
  [303, -3],
  [319, 5],
  [328, 12],
  [331, 17],
  [331, 22],
  [328, 26],
  [323, 27],
  [317, 25],
  [311, 21],
  [296, 16],
  [278, 11],
  [254, 6],
  [228, 2],
  [199, 0.3],
  [176, 0],
  [0, 0],
];

// Transfer only the localized ink. The glaze and the clay underneath are 3D.
function decal(art: Element) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '-484 -484 968 968');
  svg.setAttribute('width', '2048');
  svg.setAttribute('height', '2048');
  const styles = getComputedStyle(art);

  for (const key of ['--tt-color-ink', '--tt-color-panel', '--tt-font-heading']) {
    svg.style.setProperty(key, styles.getPropertyValue(key));
  }

  svg.style.fontFamily = styles.fontFamily;
  svg.append(art.cloneNode(true));
  return (
    'data:image/svg+xml;charset=utf-8,' +
    encodeURIComponent(new XMLSerializer().serializeToString(svg))
  );
}

export function saucer(texture: Texture, redraw: () => void, failed: () => void, finish = glaze) {
  const paper = document.createElement('canvas');
  paper.width = paper.height = 2048;
  const ink = new CanvasTexture(paper);
  ink.colorSpace = SRGBColorSpace;
  ink.anisotropy = 8;
  const clay = new LatheGeometry(
    profile.map(([r, y]) => new Vector2(r, y)),
    320,
  );
  const piece = new Mesh(clay, finish(texture, ink));
  let pending: HTMLImageElement | undefined;
  let previous = '';
  return {
    piece,
    print(art: SVGGElement | null, language: string, selection: string) {
      const key = language + selection;

      if (key === previous) return;

      if (!art) return;

      previous = key;
      const image = new Image();
      pending = image;
      image.onload = () => {
        if (pending !== image) return;

        const ctx = paper.getContext('2d');

        if (!ctx) return failed();

        ctx.clearRect(0, 0, paper.width, paper.height);
        ctx.drawImage(image, 0, 0);
        ink.needsUpdate = true;
        redraw();
      };
      image.onerror = () => {
        if (pending === image) failed();
      };
      image.src = decal(art);
    },
    dispose() {
      pending = undefined;
      ink.dispose();
      clay.dispose();
      piece.material.dispose();
    },
  };
}
