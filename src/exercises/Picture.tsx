/**
 * A self-hosted OpenMoji image (S21): `openmoji:<CODE>` is served from `img/openmoji/<CODE>.svg` under the app base.
 * Every image carries its "Source" detail one tap away (CON-05): OpenMoji, CC BY-SA 4.0, with links.
 */
import { OPENMOJI } from '../credits/licenses';
import { SourceInfo } from '../ui/SourceInfo';

export const imageUrl = (image: string, base: string = import.meta.env.BASE_URL): string | null => {
  const m = /^openmoji:([0-9A-F-]+)$/i.exec(image);
  return m ? `${base}img/openmoji/${(m[1] as string).toUpperCase()}.svg` : null;
};

export function Picture({ image, alt }: { image: string; alt: string }) {
  const src = imageUrl(image);
  if (!src) return null;
  return (
    <figure class="picture-wrap">
      <img class="picture" src={src} alt={alt} width={96} height={96} />
      <SourceInfo source={OPENMOJI} />
    </figure>
  );
}
