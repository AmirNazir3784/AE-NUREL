import { pricingAvailable } from "@/lib/pricing-visibility";
import { notFound } from "next/navigation";
import { accountPreviewAvailable } from "@/lib/account-preview";
import { pageMetadata } from "@/lib/site-metadata";
import { PricingPage } from "@/features/membership/pricing-page";
import { membershipEnabled } from "@/lib/membership-config";
import "@/features/membership/membership.css";
export const metadata = { ...pageMetadata("Every tool you need. Free to start, Premium to go further.", "Compare AENural Free with Premium ($20 one-time): 12 major tools, 17 small tools, and the Source Window package.", "/pricing"), robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";
export default function Page() { if (!pricingAvailable() || !accountPreviewAvailable()) notFound(); return <PricingPage openAccess={!membershipEnabled()} />; }
