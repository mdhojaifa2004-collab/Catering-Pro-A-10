"use client";

import Link from "next/link";
import { ArrowRight, Banknote, XCircle } from "lucide-react";
import { CustomerPageHeader, CustomerPanel } from "@/components/dashboard/customer/CustomerUi";
import { CUSTOMER_STYLES } from "@/components/dashboard/shared/styles";

export default function PaymentCancelPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <div className="text-center">
        <span className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-[#b0382c18] text-[#8f2a20] mb-4">
          <XCircle className="h-10 w-10" />
        </span>
        <h1 className="font-playfair text-[36px] text-[#242722]">Payment Cancelled</h1>
        <p className="mt-2 text-[15px] text-[#7a7d74]">
          Your payment was not completed. No amount was captured from your account.
        </p>
      </div>

      <CustomerPanel className="mt-8" title="What happens next">
        <ul className="space-y-3 text-[14px]">
          <li className="flex items-start gap-3">
            <Banknote className="h-5 w-5 shrink-0 mt-0.5 text-[#727C58]" />
            <div>
              <p className="font-medium text-[#242722]">Your booking is unaffected</p>
              <p className="mt-0.5 text-[#7a7d74]">
                Cancelling the payment page does not cancel your booking. You can still return to pay later.
              </p>
            </div>
          </li>
          <li className="flex items-start gap-3">
            <Banknote className="h-5 w-5 shrink-0 mt-0.5 text-[#727C58]" />
            <div>
              <p className="font-medium text-[#242722]">No charge was made</p>
              <p className="mt-0.5 text-[#7a7d74]">
                Because the payment was not completed, no money was debited from your card or mobile wallet.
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
