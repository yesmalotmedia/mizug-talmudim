import ErrorPage from "@/page-components/ErrorPage";

export const metadata = { title: "הדף לא נמצא", robots: { index: false } };

export default function NotFound() {
  return <ErrorPage />;
}
