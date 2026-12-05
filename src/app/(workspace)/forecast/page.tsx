import type { Metadata } from "next";
import { Forecasting } from "@/components/forecast";
export const metadata: Metadata = { title: "Forecasting" };
export default function Page() {
  return <Forecasting />;
}
