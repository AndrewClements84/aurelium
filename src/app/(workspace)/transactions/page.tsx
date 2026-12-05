import { Suspense } from "react";
import type { Metadata } from "next";
import { Transactions } from "@/components/transactions";
export const metadata: Metadata = { title: "Transactions" };
export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="page-loading" role="status">
          Preparing your ledger…
        </div>
      }
    >
      <Transactions />
    </Suspense>
  );
}
