import { useShop } from "@/store/context/ShopContext";
export function AboutPage() {
  const { profile } = useShop();
  return (
    <section className="container-shop max-w-3xl py-14">
      <h1 className="mb-5 text-3xl font-bold">{profile.aboutTitle || "من نحن"}</h1>
      <p className="mb-6 text-xl font-bold text-brand-700">{profile.name}</p>
      <div className="whitespace-pre-wrap break-words text-lg leading-loose">
        {profile.aboutText}
      </div>
    </section>
  );
}
