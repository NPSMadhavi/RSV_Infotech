import { Link } from "react-router-dom";
import { t as T } from "../i18n";

/* "Back to home" button used across inner pages (About Us, Services, Contact).
   Clicking it always navigates directly to the Home page (/). */
export default function BackLink({ href = "/", label = "Back to home" }) {
  return (
    <Link
      to={href}
      className="fade-up group inline-flex items-center gap-3 text-[14px] font-medium text-ink transition-colors duration-200 outline-none hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-dot"
    >
      <span className="grid h-10 w-10 place-items-center rounded-full bg-white shadow-[0_6px_18px_-10px_rgba(12,38,72,.45),inset_0_0_0_1px_rgba(12,38,72,.08)] transition-[background,transform,box-shadow] duration-300 ease-brand group-hover:-translate-x-1 group-hover:bg-ink group-hover:shadow-[0_8px_20px_-8px_rgba(12,38,72,.5)] group-focus-visible:-translate-x-1 group-focus-visible:bg-ink">
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="h-[17px] w-[17px] fill-none stroke-ink transition-[stroke] duration-300 [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.8] group-hover:stroke-white group-focus-visible:stroke-white"
        >
          <path d="M19 12H5M11 6l-6 6 6 6" />
        </svg>
      </span>
      <span>{T(label)}</span>
    </Link>
  );
}
