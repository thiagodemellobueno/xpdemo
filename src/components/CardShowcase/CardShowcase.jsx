import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Card from '../Card/Card';
import './_card-showcase.scss';
import cardData from '../../data/card-data';

function FocusedCard({ card, origin, placeholderRef, onClose }) {
  const [isFlipped, setIsFlipped] = useState(false);
  const previewRef = useRef(null);
  const elementRef = useRef(null);
  const closeRef = useRef(null);
  const animationRef = useRef(null);
  const closingRef = useRef(false);

  useLayoutEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current.focus({ preventScroll: true });

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const preview = previewRef.current;
      const to = preview.getBoundingClientRect();
      animationRef.current = preview.animate([
        { transform: `translate(${origin.left - to.left}px, ${origin.top - to.top}px) scale(${origin.width / to.width}, ${origin.height / to.height})` },
        { transform: 'translate(0, 0) scale(1, 1)' },
      ], { duration: 300, easing: 'ease-out' });
    }

    return () => {
      if (animationRef.current) animationRef.current.cancel();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  const close = () => {
    if (closingRef.current) return;
    closingRef.current = true;
    if (animationRef.current) animationRef.current.cancel();

    const home = placeholderRef.current;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !home || !home.isConnected) {
      onClose();
      return;
    }

    const preview = previewRef.current;
    const from = preview.getBoundingClientRect();
    const to = home.getBoundingClientRect();
    const animation = preview.animate([
      { transform: 'translate(0, 0) scale(1, 1)' },
      { transform: `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${to.width / from.width}, ${to.height / from.height})` },
    ], { duration: 350, easing: 'ease-in-out', fill: 'forwards' });
    animationRef.current = animation;
    animation.onfinish = onClose;
  };

  const handleKeyDown = event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
    } else if (event.key === 'Tab') {
      event.preventDefault();
      if (document.activeElement === closeRef.current) {
        elementRef.current.focus();
      } else {
        closeRef.current.focus();
      }
    }
  };

  return createPortal(
    <div
      className="card-focus-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Card preview"
      onClick={event => {
        if (event.target === event.currentTarget) close();
      }}
      onKeyDown={handleKeyDown}
    >
      <Card
        {...card}
        focused
        cardRef={previewRef}
        elementRef={elementRef}
        hasTiltEffect
        isFlipped={isFlipped}
        onClick={() => {
          if (!closingRef.current) setIsFlipped(value => !value);
        }}
        onKeyDown={event => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            if (!closingRef.current) setIsFlipped(value => !value);
          }
        }}
      />
      <button ref={closeRef} className="card-focus-close" type="button" aria-label="Close card" title="Close" onClick={close}>
        ×
      </button>
    </div>,
    document.body
  );
}

function CardShowcase() {
  const [flippedCards, setFlippedCards] = useState({});
  const [focusedCard, setFocusedCard] = useState(null);
  const pendingClicks = useRef(new Map());
  const focusActive = useRef(false);
  const placeholderRef = useRef(null);
  const cardElements = useRef({});
  const returnFocus = useRef(null);

  useEffect(() => () => {
    pendingClicks.current.forEach(pending => clearTimeout(pending.timer));
  }, []);

  useLayoutEffect(() => {
    if (!focusedCard && returnFocus.current) {
      cardElements.current[returnFocus.current]?.focus({ preventScroll: true });
      returnFocus.current = null;
    }
  }, [focusedCard]);

  const setCardFlipped = (id, value) => {
    setFlippedCards(cards => ({ ...cards, [id]: value }));
  };

  const toggleCard = id => {
    setFlippedCards(cards => ({ ...cards, [id]: !(cards[id] ?? true) }));
  };

  const openCard = (card, element, restorePending = false) => {
    const pending = pendingClicks.current.get(card.id);
    if (pending) {
      clearTimeout(pending.timer);
      pendingClicks.current.delete(card.id);
      if (restorePending) setCardFlipped(card.id, pending.wasFlipped);
    }
    focusActive.current = true;
    setFocusedCard({ card, origin: element.closest('.card').getBoundingClientRect() });
  };

  const handleClick = (event, card, isFlipped) => {
    if (event.detail > 1) return;
    const previous = pendingClicks.current.get(card.id);
    if (previous && !previous.fired) {
      clearTimeout(previous.timer);
      toggleCard(card.id);
      isFlipped = !isFlipped;
    }
    const pending = { wasFlipped: isFlipped, fired: false, timer: null };
    pending.timer = setTimeout(() => {
      if (!focusActive.current) {
        toggleCard(card.id);
        pending.fired = true;
      } else {
        pendingClicks.current.delete(card.id);
      }
    }, 350);
    pendingClicks.current.set(card.id, pending);
  };

  return (
    <>
      <div className="showcase">
        {cardData.cards.map(card => {
          if (focusedCard?.card.id === card.id) {
            return <div key={card.id} className="card" ref={placeholderRef} aria-hidden="true" />;
          }
          const isFlipped = flippedCards[card.id] ?? true;
          return (
            <Card
              {...card}
              key={card.id}
              hasTiltEffect
              isFlipped={isFlipped}
              elementRef={element => { cardElements.current[card.id] = element; }}
              onClick={event => handleClick(event, card, isFlipped)}
              onDoubleClick={event => {
                event.preventDefault();
                openCard(card, event.currentTarget, true);
              }}
              onKeyDown={event => {
                if (event.key === 'Enter' && event.shiftKey) {
                  event.preventDefault();
                  openCard(card, event.currentTarget);
                } else if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  toggleCard(card.id);
                }
              }}
            />
          );
        })}
      </div>
      {focusedCard && (
        <FocusedCard
          card={focusedCard.card}
          origin={focusedCard.origin}
          placeholderRef={placeholderRef}
          onClose={() => {
            returnFocus.current = focusedCard.card.id;
            focusActive.current = false;
            setFocusedCard(null);
          }}
        />
      )}
    </>
  );
}

export default CardShowcase;
