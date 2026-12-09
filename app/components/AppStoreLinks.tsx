import { site } from '../site';

export function AppStoreLinks() {
  return Object.values(site.stores).map(({ url, label }) => (
    <a key={url} className="btn btn-primary" href={url}>{label}</a>
  ));
}
