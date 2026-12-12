import Image from 'next/image';
import coffeeQr from '../public/buy-me-a-coffee-qr.png';

const coffeeProfile = 'https://www.buymeacoffee.com/abhishekumar';

export function CoffeeSupport() {
  return <article className="card coffee-support">
    <h3>Support Cogniva</h3>
    <div className="coffee-qr-frame">
      <Image src={coffeeQr} alt="Scan to open Cogniva’s Buy Me a Coffee page" unoptimized />
    </div>
    <a className="button coffee-button" href={coffeeProfile}>
      <span aria-hidden="true">☕</span>
      <span>Buy me a coffee</span>
    </a>
  </article>;
}
