export const skills = ['frontend-fundamentals', 'google-typescript-style'];
export const features = [
  'history',
  'memberships',
  'tea-collection',
  'tasting',
  'account',
  'review',
  'sharing',
  'shell',
];

// Home, Header and Privacy coordinate these workflows through their feature entries.
export const shellDependencies = ['account', 'history', 'sharing', 'tasting'];

export const roles = 'components hooks services models types constants enums utils fixtures'.split(
  ' ',
);
export const sharedRoles = [...roles, 'http', 'i18n'];

export const subfeatures = [];
export const limits = {
  files: 7,
  width: 7,
  depth: 5,
  markup: 100,
  component: 200,
  max: 300,
  fn: 50,
};
export const exceptions = {};
export const roots = ['src', 'tests', 'browser', 'stories', '.storybook', 'verification'];

export const layers = {
  pages: ['features', 'design-system', 'shared', 'styles'],
  features: ['design-system', 'shared'],
  'design-system': ['shared'],
  shared: ['shared'],
  styles: ['design-system'],
};

// Loading these through the provider entries moves route CSS into _app.
export const screens = [
  'features/shell/components/Home/Home.tsx',
  'features/tasting/components/LiveWorkspace/LiveWorkspace.tsx',
  'features/sharing/components/SharedResult.tsx',
];

export const schema = 'src/shared/types/schema.ts';
export const validators = 'src/shared/http/validation/validators.mjs';
export const dispatcher = 'src/shared/http/validation/dispatch.ts';

export const secondary = [
  schema.slice(4),
  'design-system/styles/layout/navigation.module.css',
  'design-system/styles/layout/listing.module.css',
  'design-system/styles/layout/workspace.module.css',
  'design-system/styles/layout/forms.module.css',
  'design-system/molecules/scroll/PaneSwitch.tsx',
  'design-system/styles/review.module.css',
  'design-system/styles/phone.module.css',
  'design-system/molecules/feedback/StatusMessage/StatusMessage.tsx',
  'design-system/organisms/MetadataForm/MetadataForm.tsx',
  'design-system/organisms/ProfilePanel/ProfilePanel.tsx',
  'design-system/organisms/ProfileScene/ProfileScene.tsx',
  'design-system/organisms/ProfilePreview/ProfilePreview.tsx',
  'design-system/organisms/ProfileWorkspace/ProfileWorkspace.tsx',
  'design-system/organisms/Result/Result.tsx',
  'design-system/organisms/TeaForm/TeaForm.tsx',
  'design-system/profile/header.tsx',
  'design-system/wheels/index.ts',
  'design-system/organisms/SiteHeader/SiteHeader.tsx',
  'design-system/organisms/NamedWheels/NamedWheels.tsx',

  'design-system/labels/intensity.ts',
  'design-system/labels/profile.ts',
  'design-system/overlays.tsx',
  'design-system/theme/theme.tsx',
  'design-system/theme/DocumentTheme.tsx',
  'design-system/tokens/tokens.css',
  'design-system/tokens/fonts/fonts.css',
  'design-system/assets/paper/page.css',
  'design-system/organisms/AromaCircle/AromaCircle.tsx',
  'design-system/organisms/SampleWheel/SampleWheel.tsx',
  'design-system/organisms/WheelAvailability/WheelAvailability.tsx',
  'shared/i18n/format.ts',
  'shared/constants/featureFlags.ts',
  'shared/constants/tasting.ts',
  'shared/types/profile.ts',
  'shared/types/tasting.ts',
  'shared/types/tea.ts',
  'shared/types/wheel.ts',
  'shared/utils/wheelSize.ts',
  'styles/globals.css',
];

export const production = (file) =>
  file.startsWith('src/') &&
  !/\/(?:fixtures|__tests__|stories|tests)\/|\.(?:stories|test|spec)\./.test(file);

export const source = /\.(?:[mc]?[jt]sx?|css)$/;

export function owner(file) {
  const [, layer, name, topic] = file.split('/');

  if (layer === 'shared' && name === 'models') return 'shared/models/' + topic;

  return ['features', 'shared'].includes(layer) ? layer + '/' + name : layer;
}

export function entry(file) {
  return secondary.includes(file.slice(4)) || file === 'src/' + owner(file) + '/index.ts';
}
