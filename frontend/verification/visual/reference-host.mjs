export function referenceHost(platform = process.platform, arch = process.arch) {
  const host = platform + '-' + arch;

  if (host === 'darwin-arm64') return 'verification/references/';

  if (host === 'linux-x64') return 'verification/references/linux-x64/';

  throw new Error('Unsupported visual reference host ' + host + '. See verification/README.md.');
}
