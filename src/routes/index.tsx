import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "@/store/views/HomePage";
import { pageHead } from "@/store/metadata";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () =>
    pageHead("دار العنبر", "عطور عربية فاخرة ومستحضرات التجميل والعناية بالبشرة والشعر", true),
  component: Index,
});

// IMPORTANT: Replace this placeholder. See ./README.md for routing conventions.
function Index() {
  const navigate = Route.useNavigate();
  return (
    <HomePage
      onCategoryClick={(id) => {
        void navigate({ to: "/category/$categoryId", params: { categoryId: id } });
      }}
    />
  );
}
