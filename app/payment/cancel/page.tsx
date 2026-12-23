"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Banknote, Loader2, XCircle } from "lucide-react";
import { CustomerPanel } from "@/components/dashboard/customer/CustomerUi";
import { CUSTOMER_STYLES } from "@/components/dashboard/shared/styles";

const ERROR_MESSAGES: Record<string, { title: string; description: string }> = {
  payment_cancelled: {
    title: "Payment Cancelled",
    description: "Your payment was cancelled on the SSLCommerz gateway before it was completed.",
  },
  payment_failed: {
    title: "Payment Failed",
    description: "The SSLCommerz gateway reported that the payment attempt failed.",
  },
  validation_failed: {
    title: "Payment Not Verified",
    description: "The payment could not be verified by our server, so this booking was not marked as paid.",
  },
  validation_unavailable: {
    title: "Verification Unavailable",
    description: "We could not reach SSLCommerz to verify this payment right now. Your booking was not marked as paid.",
  },
  missing_validation: {
    title: "Payment Not Verified",
    description: "The gateway callback did not include the details required to verify this payment.",
  },
  transaction_not_found: {
    title: "Payment Not Verified",
    description: "We could not match this callback to a payment initiated from your account.",
  },
  booking_not_found: {
    title: "Payment Not Verified",
    description: "The booking linked to this payment could not be found.",
  },
  duplicate_transaction: {
    title: "Payment Already Recorded",
    description: "This booking was already settled by another payment transaction. Please check your payment history.",
  },
  server_error: {
    title: "Payment Not Verified",
    description: "Something went wrong while processing the payment result. Your booking was not marked as paid.",
  },
};

function PaymentCancelContent() {
  const searchParams = useSearchParams();
  const errorCode = searchParams.get("error") || "payment_cancelled";
  const content = ERROR_MESSAGES[errorCode] ?? ERROR_MESSAGES.payment_cancelled;

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <div className="text-center">
        <span className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-[#b0382c18] text-[#8f2a20] mb-4">
          <XCircle className="h-10 w-10" />
        </span>
        <h1 className="font-playfair text-[36px] text-[#242722]">{content.title}</h1>
        <p className="mt-2 text-[15px] text-[#7a7d74]">{content.description}</p>
      </div>

      <CustomerPanel className="mt-8" title="What happens next">
        <ul className="space-y-3 text-[14px]">
          <li className="flex items-start gap-3">
            <Banknote className="h-5 w-5 shrink-0 mt-0.5 text-[#727C58]" />
            <div>
              <p className="font-medium text-[#242722]">Your booking is unaffected</p>
              <p className="mt-0.5 text-[#7a7d74]">
                A cancelled or failed payment does not cancel your booking. You can return to your booking and try
                again.
              </p>
            </div>
          </li>
          <li className="flex items-start gap-3">
            <Banknote className="h-5 w-5 shrink-0 mt-0.5 text-[#727C58]" />
            <div>
              <p className="font-medium text-[#242722]">Booking not marked as paid</p>
              <p className="mt-0.5 text-[#7a7d74]">
                A booking is only marked as Paid after SSLCommerz payment is verified by our server. Check your payment
                history to see the latest attempt status.
              </p>
            </div>
          </li>
        </ul>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link href="/dashboard/customer/bookings" className={CUSTOMER_STYLES.btnAccent}>
            Return to Bookings
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/dashboard/customer/payments" className={CUSTOMER_STYLES.btnOutline}>
            <Banknote className="h-4 w-4" />
            View Payment History
          </Link>
        </div>
      </CustomerPanel>
    </div>
  );
}

export default function PaymentCancelPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-2xl px-4 py-16 text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-[#727C58]" />
          <p className="mt-3 text-[14px] text-[#7a7d74]">Loading payment status...</p>
        </div>
      }
    >
      <PaymentCancelContent />
    </Suspense>
  );
}
