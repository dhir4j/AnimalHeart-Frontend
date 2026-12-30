import Link from "next/link";
import { PawIcon } from "@/components/Icons";

export default function NotFound() {
  return (
    <div className="wrap">
      <div className="empty" style={{ margin: "48px 0 80px" }}>
        <span className="empty__ico"><PawIcon size={28} /></span>
        <b>We couldn&apos;t find that page.</b>
        <p>It may have moved, or the link is out of date.</p>
        <Link href="/shop" className="btn btn--primary">Go to the shop</Link>
      </div>
    </div>
  );
}
