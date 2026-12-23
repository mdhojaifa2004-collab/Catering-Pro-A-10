"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { apiRequest, getAuthToken } from "@/lib/api";

function PaymentInitContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const bookingId = searchParams.get("bookingId");
  const method = searchParams.get("method") || "Card";
  const startedRef = useRef(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const missingBookingId = !bookingId;
  const displayError = missingBookingId ? "Booking ID is missing." : error;

  useEffect(() => {
    if (startedRef.current || !bookingId) return;
    startedRef.current = true;

    const initPayment = async () => {
      try {
        const token = await getAuthToken();
        if (!token) {
          throw new Error("You need to be signed in to pay for this booking.");
        }

        const result = await apiRequest<{
          success?: boolean;
          gatewayUrl?: string;
          transactionId?: string;
        }>(`/api/bookings/${bookingId}/pay`, {
          method: "POST",
          token,
          body: { method },
        });

        if (!result.ok || !result.data?.success || !result.data?.gatewayUrl) {
          throw new Error(result.message || "Payment initialization failed.");
        }

        // Redirect to the SSLCommerz Gateway URL returned by the backend.
        window.location.href = result.data.gatewayUrl;
      } catch (err) {
        const message = err instanceof Error ? err.message : "An error occurred during payment initialization.";
        setError(message);
        toast.error(message);
        setLoading(false);
      }
    };

    void initPayment();
  }, [bookingId, method]);

  if (displayError) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4 px-4 text-center">
        <p className="text-lg text-red-500">{displayError}</p>
        <button
          type="button"
          onClick={() => router.push("/dashboard/customer/bookings")}
          className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          Return to Bookings
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-3">
        <Loader2 className="h-7 w-7 animate-spin text-[#727C58]" />
        <p className="text-lg">Initializing payment gateway...</p>
      </div>
    );
  }

  return null;
}

export default function PaymentPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen flex-col items-center justify-center gap-3">
          <Loader2 className="h-7 w-7 animate-spin text-[#727C58]" />
          <p className="text-lg">Loading payment page...</p>
        </div>
      }
    >
      <PaymentInitContent />
    </Suspense>
  );
}
