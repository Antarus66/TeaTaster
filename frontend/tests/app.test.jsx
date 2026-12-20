import React from 'react';
import { test, expect, vi } from 'vitest';
import { render, fireEvent, screen } from '@testing-library/react';
import '../i18n/i18n';
import Label from '../components/UI/Label';
test('chip removal', () => {
  const remove = vi.fn();
  render(<Label onClick={remove}>Tea</Label>);
  fireEvent.click(screen.getByText('Tea'));
  expect(remove).toHaveBeenCalledOnce();
});
import LangControls from '../components/header/LangControls';
import i18n from '../i18n/i18n';
test('language menu changes locale', async () => {
  render(<LangControls />);
  fireEvent.click(screen.getByLabelText('Switch language'));
  fireEvent.click(await screen.findByText('UA'));
  expect(i18n.language).toBe('ua');
});
