import {
  DirectionalLight,
  Group,
  HemisphereLight,
  type Mesh,
  OrthographicCamera,
  Scene,
  type MeshPhysicalMaterial,
  type BufferGeometry,
} from 'three';
import { whiteGlaze } from '@/design-system/wheels/designs/GlazedCup/Flowing/glaze/ink';
import type { Glaze } from '@/design-system/wheels/designs/GlazedCup/profile/contract';
import { dish, ribbon } from '@/design-system/wheels/designs/GlazedCup/profile/ribbons/pottery';

export { align } from '@/design-system/profile/projection/align';
type Piece = Mesh<BufferGeometry, MeshPhysicalMaterial>;

function release(piece: Piece) {
  piece.geometry.dispose();
  piece.material.map?.dispose();
  piece.material.dispose();
  piece.dispose();
}

function samePoints(last: Glaze | undefined, next: Glaze) {
  return (
    last &&
    last.pairs.length === next.pairs.length &&
    next.pairs.every(({ from, to }, i) => last.pairs[i].from === from && last.pairs[i].to === to)
  );
}

// Each pair owns a strip and one narrow trim. Filtering changes opacity only.
export class Sculpture {
  readonly scene = new Scene();
  readonly camera = new OrthographicCamera(-1, 1, 1, -1, 1, 4000);
  private readonly plate = new Group();
  private readonly strips = new Group();
  private surface: Piece[] = [];
  private ribbons: Piece[][] = [];
  private last?: Glaze;
  private well?: HTMLCanvasElement;
  private compact = false;

  constructor() {
    const windowLight = new DirectionalLight('#fff6e5', 1.85);
    windowLight.position.set(-5, 7, 5);
    const backLight = new DirectionalLight(whiteGlaze, 1.3);
    backLight.position.set(6, 4, -5);
    this.scene.add(windowLight, backLight, new HemisphereLight('#fffdf3', '#d7c6ae', 1.72));
    this.scene.add(this.plate, this.strips);
  }

  update(glaze: Glaze, well: HTMLCanvasElement, compact = false) {
    // Change tessellation only at the boundary between lift and inspection.
    const rebuild = this.compact !== compact;
    this.compact = compact;

    if (!rebuild && this.last === glaze && this.well === well) return false;

    if (rebuild || this.well !== well) {
      this.plate.clear();
      this.surface.forEach(release);
      this.surface = dish(well, compact);
      this.plate.add(...this.surface);
      this.well = well;
    }

    const reuse = !rebuild && samePoints(this.last, glaze);

    if (!reuse) this.clearRibbons();

    glaze.pairs.forEach((pair, i) => {
      const color = glaze.colors.get(pair.from.id);

      if (!color) throw Error('Missing published ribbon color');

      if (reuse) {
        const [strip, trim] = this.ribbons[i];
        strip.material.color.set(color);
        strip.material.opacity = pair.active ? 0.85 : 0.08;
        trim.material.opacity = pair.active ? 0.94 : 0.1;
      } else {
        const pieces = ribbon(pair, color, compact || glaze.pairs.length > 128);
        this.strips.add(...pieces);
        this.ribbons.push(pieces);
      }
    });
    this.last = glaze;
    return true;
  }

  private clearRibbons() {
    this.strips.clear();
    this.ribbons.forEach((pieces) => pieces.forEach(release));
    this.ribbons = [];
  }

  dispose() {
    this.clearRibbons();
    this.plate.clear();
    this.surface.forEach(release);
    this.surface = [];
    this.scene.traverse((object) => object.dispose());
    this.camera.dispose();
    this.scene.clear();
    this.last = undefined;
    this.well = undefined;
  }
}
