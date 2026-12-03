import React, { useRef, useEffect } from 'react'
import VanillaTilt from 'vanilla-tilt';

function Tilt(props) {
  const { options, ...rest } = props;
  const tilt = useRef(null);
  useEffect(() => {
    const element = tilt.current;
    VanillaTilt.init(element, options);
    const instance = element.vanillaTilt;
    const glare = instance.glareElementWrapper;
    const glareInner = instance.glareElement;
    const faceGlares = Array.from(element.querySelectorAll('.card__front, .card__back'), face => {
      const faceGlare = glare.cloneNode(true);
      faceGlare.classList.add('face-glare');
      faceGlare.style.zIndex = '3';
      faceGlare.setAttribute('aria-hidden', 'true');
      face.appendChild(faceGlare);
      return faceGlare;
    });
    const syncGlare = () => {
      faceGlares.forEach(faceGlare => {
        faceGlare.firstElementChild.style.cssText = glareInner.style.cssText;
      });
    };
    const observer = new MutationObserver(syncGlare);
    glare.style.visibility = 'hidden';
    observer.observe(glareInner, { attributes: true, attributeFilter: ['style'] });
    syncGlare();

    return () => {
      observer.disconnect();
      faceGlares.forEach(faceGlare => faceGlare.remove());
      instance.destroy();
      glare.remove();
    };
  }, [options]);
  return <div ref={tilt} {...rest} />;
};

const ConditionalTilter = ({ condition, children }) =>
  condition ?
    <Tilt className="tilter" data-tilt-glare data-tilt-max-glare="0.8" data-tilt-scale="1.1">
      {children}
    </Tilt>
    : children;

export default ConditionalTilter;
