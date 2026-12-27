/** Only save a complete validated export. Never persist its capability. */
export function downloadAccount(file: Blob) {
  const url = URL.createObjectURL(file);
  try {
    const link = document.createElement('a');
    link.href = url;
    link.download = 'account.json';
    link.click();
  } finally {
    URL.revokeObjectURL(url);
  }
}
