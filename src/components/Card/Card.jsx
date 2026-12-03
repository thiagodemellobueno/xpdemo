
import React, { Fragment, useState, useRef, useEffect} from 'react'
import CardFrame from '../../svg/card-frame.svg';
import CardFrameBack from '../../svg/card-frame-back.svg';
import ConditionalTilter from '../ConditionalTilter/ConditionalTilter';
import cardBack from '../../img/cardback-with-frame.webp';

import "./_card.scss";

const cardType = "Billionaires";

const Card = ({ flippedByDefault, flipOnDelay, flipDelay, hasTiltEffect, id, img, rarity, name, type }) => {
  const [isFlipped, setOrientation] = useState(flippedByDefault);
  const tilt = hasTiltEffect ? hasTiltEffect : false;
  const flipCard = () => {
    setOrientation(isFlipped? false : true)
  };

  const imageLoaded = useRef(false);
  const delayElapsed = useRef(false);
  const initialOrientation = useRef(isFlipped);

  useEffect(() => {
    if (flipOnDelay == true) {
      const timer = setTimeout( ()=> {
        delayElapsed.current = true;
        if (imageLoaded.current) {
          setOrientation(!initialOrientation.current);
        }
      }, flipDelay);
      return () => clearTimeout(timer);
    }
  },[])

  return (
    <div className="card">
      <div
        className={
          `card__element
          ${rarity}
          ${ isFlipped ? 'flipped' : '' }`
        }
        onClick={ ()=> { flipCard() }}>
        <div className="card__front">
          <ConditionalTilter
            condition={ tilt }
          >
            <CardFrame />
            <img
              src={ `https://picsum.photos/526/826?grayscale&${id}` }
              onLoad={ () => {
                imageLoaded.current = true;
                if (delayElapsed.current) {
                  setOrientation(!initialOrientation.current);
                }
              }}
              onError={ () => console.error(`Failed to load image for card ${id}`) }
            />
          </ConditionalTilter>
        </div>
        <div className="card__back" aria-hidden>
          <ConditionalTilter
            condition={ tilt }
          >
            <CardFrameBack />
            <img src={cardBack} />
            <h3 className="card__type">{ type }</h3>
          </ConditionalTilter>
        </div>
      </div>
    </div>
  );
};

export default Card;
