"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, Loader2, ArrowRight, ReceiptText, XCircle } from "lucide-react";
import { apiRequest, getAuthToken } from "@/lib/api";
import type { Booking, Transaction } from "@/lib/types";
import { formatMoney } from "@/lib/utils";
import { CustomerPageHeader, CustomerPanel } from "@/components/dashboard/customer/CustomerUi";
import { StatusBadge } from "@/components/dashboard/shared/StatusBadge";
import { CUSTOMER_STYLES } from "@/components/dashboard/shared/styles";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const bookingId = searchParams.get("bookingId") || searchParams.get("value_a");
  const tranId = searchParams.get("tran_id") || searchParams.get("transactionId");

  const [loading, setLoading] = useState(true);
  const [verified, setVerified] = useState(false);
  const [booking, setBooking] = useState<Booking | null>(null);
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function verifyPayment() {
      if (!bookingId && !tranId) {
        setLoading(false);
        setErrorMsg("No booking reference or transaction ID was provided in the URL.");
        return;
      }

      try {
        const token = await getAuthToken();
        if (!token) {
          setErrorMsg("Your session could not be verified. Please sign in and check your payment history.");
          return;
        }

        const [bookingRes, txRes] = await Promise.all([
          bookingId ? apiRequest<Booking>(`/api/bookings/${bookingId}`, { token }) : Promise.resolve(null),
          apiRequest<{ transactions?: Transaction[] }>("/api/transactions", { token }),
        ]);
        if (cancelled) return;

        let fetchedBooking: Booking | null = null;
        if (bookingId) {
          if (!bookingRes?.ok || !bookingRes.data) {
            setErrorMsg(bookingRes?.message || "We could not load this booking from the server.");
            return;
          }
          fetchedBooking = bookingRes.data;
          setBooking(fetchedBooking);
        }

        // The API returns { transactions: [...] }; keep a safe fallback for older responses.
        const transactions = Array.isArray(txRes.data?.transactions) ? txRes.data.transactions : [];
        const matched =
          (tranId ? transactions.find((tx) => tx.id === tranId) : null) ??
          (fetchedBooking?.transactionId
            ? transactions.find((tx) => tx.id === fetchedBooking?.transactionId)
            : null) ??
          (bookingId
            ? transactions.find((tx) => tx.bookingId === bookingId && tx.status === "successful")
            : null) ??
          null;
        if (matched) setTransaction(matched);

        if (tranId) {
          if (!matched) {
            setErrorMsg("No payment transaction was found for this payment reference.");
            return;
          }
          if (matched.status !== "successful") {
            setErrorMsg(`Payment transaction status is "${matched.status}". Server-side verification did not confirm a successful payment.`);
            return;
          }
        }

        if (fetchedBooking) {
          if (matched && matched.bookingId && matched.bookingId !== fetchedBooking.id) {
            setErrorMsg("The payment reference does not match this booking.");
            return;
          }
          if (fetchedBooking.paymentStatus !== "paid") {
            setErrorMsg(`Payment status for this booking is currently "${fetchedBooking.paymentStatus}". Server-side verification did not confirm a successful payment.`);
            return;
          }
          if (tranId && fetchedBooking.transactionId && fetchedBooking.transactionId !== tranId) {
            setErrorMsg("The payment reference does not match the settled transaction for this booking.");
            return;
          }
          setVerified(true);
          return;
        }

        if (matched?.status === "successful") {
          setVerified(true);
          return;
        }

        setErrorMsg("The server did not verify this transaction as successful.");
      } catch {
        if (!cancelled) {
          setErrorMsg("An error occurred while verifying your payment status with the server.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    verifyPayment();
    return () => {
      cancelled = true;
    };
  }, [bookingId, tranId]);

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-[#727C5822] text-[#4f5a38] mb-4">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
        <h1 className="font-playfair text-[28px] text-[#242722]">Verifying payment...</h1>
        <p className="mt-2 text-[14px] text-[#7a7d74]">
          Please wait while we securely verify your payment status with the CaterPro server.
        </p>
      </div>
    );
  }

  if (!verified || errorMsg) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <CustomerPageHeader
          eyebrow="Payment verification"
          title="Payment could not be verified"
          subtitle="We could not confirm a successful transaction for this payment reference."
        />
        <CustomerPanel className="mt-6">
          <div className="flex items-start gap-3 rounded-2xl bg-[#C77B5815] p-5 text-[#9a4f2f]">
            <XCircle className="h-6 w-6 shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-[15px]">Verification Unsuccessful</p>
              <p className="mt-1 text-[13.5px] leading-relaxed text-[#9a4f2f]">
                {errorMsg || "The server did not verify this transaction as successful. If payment was deducted, it will be automatically reconciled or refunded by the gateway."}
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/dashboard/customer/payments" className={CUSTOMER_STYLES.btnAccent}>
              View My Payments
            </Link>
            <Link href="/dashboard/customer/bookings" className={CUSTOMER_STYLES.btnOutline}>
              Go to Bookings
            </Link>
          </div>
        </CustomerPanel>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <div className="text-center">
        <span className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-[#4f7a4a22] text-[#2f5a2b] mb-4">
          <CheckCircle2 className="h-10 w-10" />
        </span>
        <h1 className="font-playfair text-[36px] text-[#242722]">Payment Successful!</h1>
        <p className="mt-2 text-[15px] text-[#7a7d74]">
          Your payment has been securely verified by the server and recorded.
        </p>
      </div>

      <CustomerPanel className="mt-8" title="Transaction summary">
        <dl className="divide-y divide-[#EFEAE0] text-[14px]">
          {bookingId ? (
            <div className="flex justify-between py-3">
              <dt className="text-[#8d9088]">Booking ID</dt>
              <dd className="font-medium text-[#242722]">{bookingId}</dd>
            </div>
          ) : null}
          {tranId || transaction?.id ? (
            <div className="flex justify-between py-3">
              <dt className="text-[#8d9088]">Transaction ID</dt>
              <dd className="font-medium text-[#242722]">{tranId || transaction?.id}</dd>
            </div>
          ) : null}
          {booking?.reference ? (
            <div className="flex justify-between py-3">
              <dt className="text-[#8d9088]">Booking Reference</dt>
              <dd className="font-medium text-[#242722]">{booking.reference}</dd>
            </div>
          ) : null}
          {transaction?.packageName || booking?.packageName ? (
            <div className="flex justify-between py-3">
              <dt className="text-[#8d9088]">Package</dt>
              <dd className="font-medium text-[#242722]">{transaction?.packageName || booking?.packageName}</dd>
            </div>
          ) : null}
          {transaction?.amount || booking?.totalAmount ? (
            <div className="flex justify-between py-3">
              <dt className="text-[#8d9088]">Amount Paid</dt>
              <dd className="font-playfair text-[20px] font-medium text-[#242722]">
                {formatMoney(transaction?.amount || booking?.totalAmount || 0)}
              </dd>
            </div>
          ) : null}
          {transaction?.method ? (
            <div className="flex justify-between py-3">
              <dt className="text-[#8d9088]">Payment Method</dt>
              <dd className="font-medium text-[#242722]">
                {transaction.method} {transaction.cardLast4 ? `(•• ${transaction.cardLast4})` : ""}
              </dd>
            </div>
          ) : null}
          <div className="flex justify-between py-3">
            <dt className="text-[#8d9088]">Status</dt>
            <dd>
              <StatusBadge theme="customer" kind="transaction" value="successful" />
            </dd>
          </div>
        </dl>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link href="/dashboard/customer/payments" className={CUSTOMER_STYLES.btnAccent}>
            <ReceiptText className="h-4 w-4" />
            View All Payments
          </Link>
          <Link href="/dashboard/customer/bookings" className={CUSTOMER_STYLES.btnOutline}>
            View Bookings
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </CustomerPanel>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-2xl px-4 py-16 text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-[#727C58]" />
          <p className="mt-3 text-[14px] text-[#7a7d74]">Loading payment confirmation...</p>
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}
