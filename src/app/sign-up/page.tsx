import { AccessPage } from "@/features/membership/access-page";
import { purchaseProduct } from "@/features/membership/plans";
import "@/features/membership/membership.css";
export const metadata = { title: "Make room for your next idea.", openGraph: { title: "Make room for your next idea. | AENural" }, twitter: { title: "Make room for your next idea. | AENural" }, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";
export default async function Page({ searchParams }: { searchParams: Promise<{ product?: string }> }) { const p = purchaseProduct((await searchParams).product); return <AccessPage view="signup" product={p?.id} />; }
