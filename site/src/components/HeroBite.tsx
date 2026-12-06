import {useRef, type PointerEvent} from 'react';
import {VStack} from '@astryxdesign/core/Layout';
import {Text} from '@astryxdesign/core/Text';
import {WaitlistForm} from './WaitlistForm';

const LINES = [['Are', 'you', 'hungry'], ['for', 'experiences']];
const HEAL_MS = 1400;

/** The headline is the picture: each word takes a bite, the logo's three scallops, from its cap line where the pointer crosses it, and heals after. */
export function HeroBite() {
  const timers = useRef(new Map<HTMLElement, number>());

  function bite(e: PointerEvent<HTMLSpanElement>) {
    const el = e.currentTarget, r = el.getBoundingClientRect();
    window.clearTimeout(timers.current.get(el));
    el.style.setProperty('--bx', `${e.clientX - r.left}px`);
    el.classList.add('is-bitten');
  }

  function heal(e: PointerEvent<HTMLSpanElement>) {
    const el = e.currentTarget;
    if (el.dataset.rest !== undefined) return;
    timers.current.set(el, window.setTimeout(() => el.classList.remove('is-bitten'), HEAL_MS));
  }

  return (
    <section className="hero hero--bite grained" id="top" aria-labelledby="hero-title">
      <section className="hero__copy container">
        <VStack gap={8} hAlign="start">
          <h1 className="bite-head" id="hero-title">
            {LINES.map((words, li) => (
              <span className="bite-head__line" key={li}>
                {words.map((w, wi) => {
                  const rest = w === 'experiences';
                  return (
                    <span key={w}>
                      <span className={`bite-word${rest ? ' is-bitten' : ''}`} data-rest={rest ? '' : undefined} onPointerEnter={bite} onPointerDown={bite} onPointerLeave={heal}>{w}</span>
                      {wi < words.length - 1 && ' '}
                    </span>
                  );
                })}
                {li === LINES.length - 1 && (
                  <span className="bite-q">
                    <span className="bite-q__hook" aria-hidden="true">?</span>
                    <img className="bite-q__pin" src="/brand/eventivore-pin.png" width="358" height="480" alt="" />
                    <span className="visually-hidden">?</span>
                  </span>
                )}
              </span>
            ))}
          </h1>
          <VStack gap={6} hAlign="start">
            <Text type="large" weight="normal" color="primary" display="block">
              <span className="hero__lead">Concerts, festivals and sports from trusted ticket sellers, in one feed</span>
            </Text>
            <WaitlistForm help="No spam. Just launch day." source="Landing page, hero" />
          </VStack>
        </VStack>
      </section>
    </section>
  );
}
