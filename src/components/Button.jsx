import { forwardRef } from "react";
import SmartLink from "./SmartLink";

/* Pill button with the signature hover: the small glowing orange dot
   grows into a circle holding a navy chevron. */

const SIZES = {
  md: {
    btn: "h-[42px] pl-[18px] pr-[46px] text-[13.5px]",
    dot: "right-4 h-2.5 w-2.5 -mt-[5px] group-hover:right-[5px] group-hover:h-8 group-hover:w-8 group-hover:-mt-4",
    icon: "h-3 w-3",
  },
  // navbar: slightly tighter on narrow phones
  nav: {
    btn: "h-[42px] pl-3.5 pr-[38px] text-[12.5px] xs:pl-[18px] xs:pr-[46px] xs:text-[13.5px]",
    dot: "right-[13px] xs:right-4 h-2.5 w-2.5 -mt-[5px] group-hover:right-[5px] group-hover:h-8 group-hover:w-8 group-hover:-mt-4",
    icon: "h-3 w-3",
  },
  lg: {
    btn: "h-[50px] sm:h-[56px] md:h-[62px] pl-5 sm:pl-6 md:pl-7 pr-[50px] sm:pr-[56px] md:pr-[62px] text-[13.5px] sm:text-[15px] md:text-[17px]",
    dot: "right-4 sm:right-5 md:right-6 h-2.5 sm:h-3 md:h-3.5 w-2.5 sm:w-3 md:w-3.5 -mt-[5px] sm:-mt-[6px] md:-mt-[7px] group-hover:right-[5px] sm:group-hover:right-[6px] md:group-hover:right-[7px] group-hover:h-[38px] sm:group-hover:h-[43px] md:group-hover:h-12 group-hover:w-[38px] sm:group-hover:w-[43px] md:group-hover:w-12 group-hover:-mt-[19px] sm:group-hover:-mt-[21.5px] md:group-hover:-mt-6",
    icon: "h-3 sm:h-3.5 md:h-4 w-3 sm:w-3.5 md:w-4",
  },
  // hero CTA: a touch smaller on phones
  hero: {
    btn: "h-[50px] sm:h-[56px] md:h-[62px] pl-5 sm:pl-6 md:pl-7 pr-[50px] sm:pr-[56px] md:pr-[62px] text-[13.5px] sm:text-[15px] md:text-[17px]",
    dot: "right-4 sm:right-5 md:right-6 h-2.5 sm:h-3 md:h-3.5 w-2.5 sm:w-3 md:w-3.5 -mt-[5px] sm:-mt-[6px] md:-mt-[7px] group-hover:right-[5px] sm:group-hover:right-[6px] md:group-hover:right-[7px] group-hover:h-[38px] sm:group-hover:h-[43px] md:group-hover:h-12 group-hover:w-[38px] sm:group-hover:w-[43px] md:group-hover:w-12 group-hover:-mt-[19px] sm:group-hover:-mt-[21.5px] md:group-hover:-mt-6",
    icon: "h-3 sm:h-3.5 md:h-4 w-3 sm:w-3.5 md:w-4",
  },
};

const Button = forwardRef(function Button(
  { href = "#", size = "md", className = "", style, children, ...rest },
  ref,
) {
  const s = SIZES[size];
  return (
    <SmartLink
      ref={ref}
      href={href}
      style={style}
      className={`group relative inline-flex items-center whitespace-nowrap rounded-full bg-ink font-medium tracking-[-.01em] text-white ${s.btn} ${className}`}
      {...rest}
    >
      {children}
      <span
        aria-hidden="true"
        className={`absolute top-1/2 grid place-items-center rounded-full bg-dot shadow-[0_0_10px_rgba(254,148,0,.7)] transition-[width,height,margin,right,box-shadow] duration-[450ms] ease-brand group-hover:shadow-none ${s.dot}`}
      >
        <svg
          viewBox="0 0 12 12"
          className={`-translate-x-1 opacity-0 transition duration-300 delay-[50ms] ease-brand group-hover:translate-x-0 group-hover:opacity-100 ${s.icon}`}
        >
          <path
            d="M4.5 2.5 8 6l-3.5 3.5"
            fill="none"
            stroke="#0c2648"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    </SmartLink>
  );
});

export default Button;
