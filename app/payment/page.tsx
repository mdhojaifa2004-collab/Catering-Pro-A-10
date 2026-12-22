'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { apiRequest } from '@/lib/api';
import { useToast } from '@/components/ui/use-toast';

export default function PaymentPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const bookingId = searchParams.get('bookingId');
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!bookingId) {
      setError('Booking ID is missing.');
      setLoading(false);
      return;
    }

    const initPayment = async () => {
      try {
        const result = await apiRequest<{
          success: boolean;
          gatewayUrl: string;
          transactionId: string;
        }>(`/api/bookings/${bookingId}/pay`, {
          method: 'POST',
          body: { method: 'SSLCommerz' }, // Backend currently expects this
        });

        if (!result.ok || !result.data?.success) {
          throw new Error(result.message || 'Payment initialization failed.');
        }

        // Redirect to SSLCommerz Gateway
        window.location.href = result.data.gatewayUrl;
      } catch (err: any) {
        console.error('Payment init error:', err);
        setError(err.message || 'An error occurred during payment initialization.');
        toast({
          title: 'Payment Error',
          description: err.message || 'Could not initialize payment.',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    initPayment();
  }, [bookingId, router, toast]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p className="text-lg">Initializing payment gateway...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4">
        <p className="text-lg text-red-500">{error}</p>
        <button
          onClick={() => router.push('/dashboard/customer/bookings')}
          className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          Return to Bookings
        </button>
      </div>
    );
  }

  return null;
}
