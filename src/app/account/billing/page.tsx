import { AccountScreen } from "@/features/membership/account-screen";
export const metadata = { title: "Your purchases and receipts.", openGraph: { title: "Your purchases and receipts. | AENural" }, twitter: { title: "Your purchases and receipts. | AENural" } };
export default function Page() { return <AccountScreen view="billing" />; }
