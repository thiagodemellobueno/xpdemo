import React, { useState, useEffect, useRef } from 'react';
import CardShowcase from './components/CardShowcase/CardShowcase';

function App() {

  const [deckWidth, setDeckWidth] = useState(0);
  const [whichSection, setSection] = useState(0);

  useEffect((args) => {
    const deck = document.getElementById("slide-deck");
    const slides = deck.querySelectorAll(".slide");
    if ( deckWidth !== 0 ) {
      setDeckWidth((slides.length * 100) + "vw");
    }
  },[]);

  return (
    <div style={{
        position:"relative",
        height: "100vh"
      }}>
      <div
        className="slide-deck"
        id="slide-deck"
        data-section={whichSection}
        style={{ width: deckWidth, left: -(100*whichSection) + "vw" }}
        >
        <section className="slide" id="card-showcase-xp">
          <CardShowcase />
        </section>
      </div>
    </div>
  );
};

export default App;
