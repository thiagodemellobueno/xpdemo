import React from 'react';
import CardFrame from '../../svg/card-frame.svg';
import CardFrameBack from '../../svg/card-frame-back.svg';
import ConditionalTilter from '../ConditionalTilter/ConditionalTilter';
import cardBack from '../../img/cardback-with-frame.webp';

import "./_card.scss";

const Card = ({
  id, name, rarity, type, isFlipped, hasTiltEffect, onClick, onDoubleClick,
  onKeyDown, cardRef, elementRef, focused
}) => (
  <div className={`card${focused ? ' card-focus-card' : ''}`} ref={cardRef}>
    <ConditionalTilter condition={hasTiltEffect}>
      <div
        ref={elementRef}
        className={`card__element ${rarity} ${isFlipped ? 'flipped' : ''}`}
        role="button"
        tabIndex={0}
        aria-label={focused ? `${name}: Flip card` : `${name}: Flip card; Shift+Enter to enlarge`}
        onClick={onClick}
        onDoubleClick={onDoubleClick}
        onKeyDown={onKeyDown}
      >
        <div className="card__front" aria-hidden={isFlipped}>
          <CardFrame />
          <img
            src={`https://picsum.photos/526/826?grayscale&${id}`}
            alt={name}
            onError={() => console.error(`Failed to load image for card ${id}`)}
          />
        </div>
        <div className="card__back" aria-hidden={!isFlipped}>
          <CardFrameBack />
          <img src={cardBack} alt="" />
          <h3 className="card__type">{type}</h3>
        </div>
      </div>
    </ConditionalTilter>
  </div>
);

export default Card;
