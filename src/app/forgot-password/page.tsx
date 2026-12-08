import { AccessPage } from "@/features/membership/access-page";
import "@/features/membership/membership.css";
export const metadata = { title: "Back to creating.", openGraph: { title: "Back to creating. | AENural" }, twitter: { title: "Back to creating. | AENural" }, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";
export default function Page() { return <AccessPage view="recovery" />; }
