import { useShop } from "@/store/context/ShopContext";
export function StoreBrand() {
  const { profile } = useShop();
  return (
    <span className="store-brand">
      <span className="store-brand-mark" data-image={Boolean(profile.logoUrl)}>
        {profile.logoUrl ? (
          <img src={profile.logoUrl} alt={profile.name} />
        ) : (
          <span aria-hidden="true">ش</span>
        )}
      </span>
      <span className="store-brand-name">{profile.name}</span>
    </span>
  );
}
