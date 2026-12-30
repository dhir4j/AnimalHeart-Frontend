import { redirect } from "next/navigation";

// Friendly category URLs: /shop/dog-food -> /shop?category=dog-food
export default async function CategoryRedirect({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  redirect(`/shop?category=${encodeURIComponent(category)}`);
}
