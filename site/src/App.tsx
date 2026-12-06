import {VStack} from '@astryxdesign/core/Layout';
import {Heading, Text} from '@astryxdesign/core/Text';
import {Link} from '@astryxdesign/core/Link';
import {WaitlistForm} from './components/WaitlistForm';
import {HairlineFigure} from './components/HairlineFigure';
import {HeroBite} from './components/HeroBite';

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
        <HairlineFigure name="city" className="city__stage" label="A city block of venues and the Eventivore pin" />
      </section>
    </section>
  );
}

function Close() {
  return (
    <section className="close" id="join" aria-labelledby="join-title">
      <section className="close__grid container">
        <HairlineFigure name="doors" className="doors__stage" label="A venue's double doors with the Eventivore pin first in the queue" />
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
