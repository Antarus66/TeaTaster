import type { DesignId } from '@/design-system/wheels';

export const featuredWheels = ['citrus', 'shino', 'ripple'] as const satisfies readonly DesignId[];
export type FeaturedWheel = (typeof featuredWheels)[number];
