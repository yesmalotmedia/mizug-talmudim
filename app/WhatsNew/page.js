import WhatsNew from "@/page-components/whatsnew/WhatsNew";

export const metadata = {
  title: "מה חדש",
  alternates: { canonical: "/WhatsNew" },
};

export default function Page() {
  return <WhatsNew />;
}
