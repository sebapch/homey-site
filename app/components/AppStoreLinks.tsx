import { site } from '../site';

const badges = {
  ios: { src: '/brand/stores/app-store.svg', width: 120, height: 40 },
  android: { src: '/brand/stores/google-play.png', width: 564, height: 168 },
};

export function AppStoreLinks() {
  return (
    <div className="store-links">
      {(['ios', 'android'] as const).map((platform) => {
        const { url, label } = site.stores[platform];

        return (
          <a key={platform} className="store-link" href={url}>
            <img {...badges[platform]} alt={label} />
          </a>
        );
      })}
    </div>
  );
}
