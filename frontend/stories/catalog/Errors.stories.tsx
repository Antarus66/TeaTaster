import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import { StatusMessage } from '@/design-system/molecules/feedback/StatusMessage/StatusMessage';
import { Layout } from '@/features/shell';

const meta = {
  title: 'Pages/Errors',
  component: StatusMessage,
  decorators: [
    (Story) => (
      <Layout>
        <Story />
      </Layout>
    ),
  ],
} satisfies Meta<typeof StatusMessage>;

export default meta;
type Story = StoryObj<typeof meta>;
export const NotFound: Story = { args: { statusCode: 404 } };
export const ServerError: Story = { args: { statusCode: 500 } };
export const Invalid: Story = { args: { statusCode: 400 } };
export const Method: Story = { args: { statusCode: 405 } };
export const Unexpected: Story = { args: { statusCode: 503 } };
