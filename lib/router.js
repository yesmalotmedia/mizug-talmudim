"use client";
// מתאם: אותו ממשק של react-router-dom שהקומפוננטות של אתר הריאקט משתמשות בו,
// על גבי הניווט של נקסט. כך הקומפוננטות עברו לנקסט בלי שינוי.
import NextLink from "next/link";
import {
  useParams as useNextParams,
  usePathname,
  useRouter,
} from "next/navigation";

export function Link({ to, href, ...props }) {
  return <NextLink href={to ?? href ?? "/"} {...props} />;
}

// הקומפוננטות מעבירות style/className כאובייקט רגיל, לא כפונקציה של isActive
// activeClassName: מגרסה ישנה של react-router (התפריט עדיין שולח אותו). לא מעבירים אותו לקישור, כי ריאקט מזהיר על תכונה לא מוכרת
export function NavLink({ to, style, className, activeClassName, ...props }) {
  const pathname = usePathname();
  const isActive = !!matchPath({ path: `${to}/*` }, pathname);
  return (
    <NextLink
      href={to}
      style={typeof style === "function" ? style({ isActive }) : style}
      className={typeof className === "function" ? className({ isActive }) : className}
      aria-current={isActive ? "page" : undefined}
      {...props}
    />
  );
}

export function useNavigate() {
  const router = useRouter();
  return (to) => {
    if (to === -1) router.back();
    else router.push(String(to));
  };
}

// בלי useSearchParams: הוא מחייב Suspense בכל דף. הקומפוננטות משתמשות רק ב-pathname.
export function useLocation() {
  const pathname = usePathname();
  return { pathname, search: "", hash: "" };
}

export function useParams() {
  return useNextParams() || {};
}

// "/BeitHamidrash/*" תואם ל-/BeitHamidrash ולכל מה שמתחתיו. "/" תואם רק לדף הבית.
// כמו ב-react-router, בלי הבחנה בין אותיות גדולות וקטנות.
export function matchPath(pattern, pathname = "") {
  const base = String(pattern?.path ?? pattern).replace(/\/\*$/, "").replace(/\/+$/, "") || "/";
  const path = pathname.replace(/\/+$/, "").toLowerCase() || "/";
  const target = base.toLowerCase();
  if (target === "/") return path === "/" ? { pathname } : null;
  return path === target || path.startsWith(`${target}/`) ? { pathname } : null;
}
