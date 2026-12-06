import {VStack} from '@astryxdesign/core/Layout';
import {Heading, Text} from '@astryxdesign/core/Text';
import {Link} from '@astryxdesign/core/Link';
import {WaitlistForm} from './components/WaitlistForm';
import {HairlineCity} from './components/HairlineCity';
import {HeroBite} from './components/HeroBite';

const BAND_PHOTO = '/photos/lights-2011-04-24-by-ian-t-mcfarland-1920.jpg';

function Nav() {
  return (
    <header className="nav">
      <nav className="nav__bar" aria-label="Main">
        <a href="#top" className="nav__home" aria-label="Eventivore, back to the top">
          <img className="nav__mark" src="/brand/eventivore-mark.png" width="105" height="128" alt="" />
          <img className="nav__wordmark" src="/brand/eventivore-wordmark.png" width="478" height="72" alt="Eventivore" />
        </a>
        <Link href="#join" color="inherit" hasUnderline>Join the waitlist</Link>
      </nav>
    </header>
  );
}

function City() {
  return (
    <section className="city well" aria-labelledby="city-title">
      <section className="city__grid container">
        <VStack gap={5} hAlign="start">
          <Heading level={2} id="city-title">Near you, or a flight away</Heading>
          <Text type="large" weight="normal" color="secondary" display="block"><span className="city__line">Search one city or any city. Venues across the world, not only yours.</span></Text>
          <p className="city__hint"><Text type="supporting" color="secondary">Move across the block to drop the pin</Text></p>
        </VStack>
        <HairlineCity />
      </section>
    </section>
  );
}

function Close() {
  return (
    <section className="close" id="join" aria-labelledby="join-title">
      <figure className="close__photo" data-slot="close" data-alt="A band on a small stage, lit from behind">
        <img src={BAND_PHOTO} width="1920" height="1534" alt="" loading="lazy" style={{objectPosition: '55% 40%'}} />
      </figure>
      <section className="close__copy container">
        <VStack gap={6} hAlign="start">
          <Heading level={2} id="join-title">Be first through the doors</Heading>
          <Text type="large" weight="normal" color="primary" display="block"><span className="close__line">One email on launch day, and nothing before it</span></Text>
          <WaitlistForm help="We only write when Eventivore opens" source="Landing page, closing form" />
        </VStack>
      </section>
    </section>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <section className="footer__grid container">
        <p className="footer__statement">Hungry for experiences</p>
        <img className="footer__mark" src="/brand/eventivore-mark.png" width="105" height="128" alt="" loading="lazy" />
        <p className="footer__legal"><Text type="supporting" color="secondary">© 2026 Eventivore</Text></p>
        <p className="footer__credits" data-credits>
          <Text type="supporting" color="secondary">
            Photographs: <a href="https://commons.wikimedia.org/wiki/File:Lights_(2011-04-24_by_Ian_T._McFarland).jpg">Ian T. McFarland</a> (CC BY-SA 2.0), via Wikimedia Commons, printed in black and white.
          </Text>
        </p>
      </section>
    </footer>
  );
}

export default function App() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Nav />
      <main id="main">
        <HeroBite />
        <City />
        <Close />
      </main>
      <Footer />
    </>
  );
}
