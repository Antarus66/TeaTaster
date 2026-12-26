import { localizedLabel } from '@/shared/i18n/format';
import type { RawAroma, RawAromaTree } from '@/shared/types/wheel';

export class Aroma {
  constructor(
    public raw: RawAroma,
    public parent: AromaTree,
  ) {}

  get id() {
    return this.raw.id;
  }

  get name() {
    return this.raw.en;
  }

  label(lang: string) {
    return localizedLabel(this.raw, lang);
  }

  getColor(): string {
    return this.raw.color || this.parent.getColor();
  }
}

export class AromaTree {
  children: (Aroma | AromaTree)[];

  constructor(
    public raw: RawAromaTree | RawAroma,
    public parent?: AromaTree,
  ) {
    this.children = (raw.children || []).map((child) =>
      child.kind === 'category' ? new AromaTree(child, this) : new Aroma(child, this),
    );
  }

  get ring() {
    return 'ring' in this.raw ? this.raw.ring : undefined;
  }

  get id() {
    return 'id' in this.raw ? this.raw.id : 'root';
  }

  get name() {
    return this.label('en');
  }

  label(lang: string) {
    return 'en' in this.raw ? localizedLabel(this.raw, lang) : '';
  }

  get color() {
    return this.raw.color;
  }

  getColor(): string {
    return this.color || this.parent?.getColor() || 'white';
  }

  leaves(): Aroma[] {
    return this.children.flatMap((n) => (n instanceof Aroma ? [n] : n.leaves()));
  }
}
