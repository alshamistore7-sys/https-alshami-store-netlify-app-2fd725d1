import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
const mocks = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: mocks }));
vi.mock('@/store/context/ShopContext', () => ({ useShop: () => ({ profile: { whatsapp: '+967771234567' } }) }));
import { TrackOrderPage } from '@/store/views/TrackOrderPage';
beforeEach(() => vi.clearAllMocks());
afterEach(cleanup);
function fill(phone = '٧٧١٢٣٤٥٦٧') {
  render(<TrackOrderPage />);
  fireEvent.change(screen.getByLabelText('رقم الطلب'), { target: { value: ' TEST-1 ' } });
  fireEvent.change(screen.getByLabelText('رقم الجوال المسجل في الطلب'), { target: { value: phone } });
  fireEvent.click(screen.getByRole('button', { name: 'بحث' }));
}
it('normalizes identity inputs and clears verified data when inputs change', async () => {
  mocks.rpc.mockResolvedValue({ data: { order_number: 'TEST-1', status: 'shipped', created_at: '2026-12-12T00:00:00Z' }, error: null });
  fill();
  await screen.findByRole('list', { name: 'مراحل الطلب' });
  expect(mocks.rpc).toHaveBeenCalledWith('track_order', { number: 'TEST-1', phone: '+967771234567' });
  expect(screen.getByRole('link', { name: 'استفسار عبر واتساب' }).getAttribute('href')).toContain('TEST-1');
  fireEvent.change(screen.getByLabelText('رقم الطلب'), { target: { value: 'OTHER' } });
  expect(screen.queryByRole('list')).not.toBeInTheDocument();
});
it('rejects invalid phones before calling the RPC', () => {
  fill('123');
  expect(mocks.rpc).not.toHaveBeenCalled();
  expect(screen.getByRole('alert')).toBeInTheDocument();
});
it('recovers after a network rejection', async () => {
  mocks.rpc.mockRejectedValue(new Error('offline'));
  fill();
  await screen.findByRole('alert');
  await waitFor(() => expect(screen.getByRole('button', { name: 'بحث' })).toBeEnabled());
});
it('does not display progress for a cancelled order', async () => {
  mocks.rpc.mockResolvedValue({ data: { order_number: 'TEST-1', status: 'cancelled', created_at: '2026-12-12T00:00:00Z' }, error: null });
  fill();
  await screen.findByText('ملغي');
  expect(screen.queryByRole('list')).not.toBeInTheDocument();
});
