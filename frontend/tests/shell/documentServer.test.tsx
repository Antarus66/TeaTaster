// @vitest-environment node
import React from 'react';
import { expect, test } from 'vitest';
import { renderToString } from 'react-dom/server';
import styled from '@emotion/styled';

import { DocumentTheme } from '@/design-system/theme/DocumentTheme';

test('independent server renders emit their own copy of identical styles', () => {
  const Sample = styled.div({ padding: 1 });

  for (const nonce of ['first', 'second']) {
    const html = renderToString(
      <DocumentTheme nonce={nonce}>
        <Sample />
      </DocumentTheme>,
    );
    expect(html).toContain('<style data-emotion="tea ');
    expect(html).toContain('nonce="' + nonce + '"');
  }
});
