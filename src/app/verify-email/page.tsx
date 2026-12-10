import { AccessPage } from "@/features/membership/access-page";
import "@/features/membership/membership.css";
import "@/features/membership/membership-otp.css";
export const metadata = { title: "One more step.", openGraph: { title: "One more step. | AENural" }, twitter: { title: "One more step. | AENural" }, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";
export default function Page() { return <AccessPage view="verification" />; }
