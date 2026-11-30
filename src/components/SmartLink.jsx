import { forwardRef } from "react";
import { Link } from "react-router-dom";

/* Internal routes ("/", "/services", "/#about") use client-side routing;
   same-page anchors ("#contact"), mailto:, tel: and external URLs stay plain <a>. */
const SmartLink = forwardRef(function SmartLink(
  { href = "#", children, ...rest },
  ref,
) {
  if (href.startsWith("/")) {
    return (
      <Link ref={ref} to={href} {...rest}>
        {children}
      </Link>
    );
  }
  const external = /^https?:/.test(href);
  return (
    <a
      ref={ref}
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      {...rest}
    >
      {children}
    </a>
  );
});

export default SmartLink;
