import { useShop } from "@/store/context/ShopContext";

export function StoreBrand() {
  const { profile } = useShop();

  return (
    <span className="store-brand">
      <span
        className="store-brand-mark !rounded-full overflow-hidden"
        data-image={Boolean(profile.logoUrl)}
      >
        {profile.logoUrl ? (
          <img
            src={profile.logoUrl}
            alt={profile.name}
            className="!h-full !w-full !rounded-full object-contain"
          />
        ) : (
          <span aria-hidden="true">ش</span>
        )}
      </span>
      <span className="store-brand-name">{profile.name}</span>
    </span>
  );
}
