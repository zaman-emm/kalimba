import ModelViewer from './ModelViewer';
import './App.css';

const sections = [
  ['01', 'Explore'],
  ['02', 'Tuning'],
  ['03', 'Records'],
  ['04', 'Shop'],
];

export default function App() {
  const kalimbaModelUrl = `${import.meta.env.BASE_URL}kalimba.glb`;

  return (
    <div className="app">
      <ModelViewer url={kalimbaModelUrl} />

      <div className="ui-layer">
        <header className="header">
          <h1 id="main-title">
            Kalimba
            <br />
            K.01 — System
          </h1>

          <nav className="nav" aria-label="Primary">
            {sections.map(([number, label]) => (
              <a className="nav-item" href={`#${label.toLowerCase()}`} key={number}>
                <span>{number}</span>
                {label}
                <span className="nav-line" aria-hidden="true" />
              </a>
            ))}
          </nav>
        </header>

        <aside className="instructions" aria-label="Interaction instructions">
          <span>Click Tines to Play</span>
          <span className="instruction-line" aria-hidden="true" />
          <span>Drag to Rotate System</span>
        </aside>

        <aside className="credits" aria-label="3D model attribution">
          <span>
            <a href="https://skfb.ly/6S6QE" target="_blank" rel="noreferrer">
              “Kalimba” by yanix
            </a>
          </span>
          <span className="credit-line" aria-hidden="true" />
          <span>
            Licensed under{' '}
            <a href="http://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">
              Creative Commons Attribution
            </a>
          </span>
        </aside>

        <footer className="footer">
          <div className="metadata">
            <span>Model</span>
            <span>Kalimba</span>
            <span>Material</span>
            <span>Acacia / Carbon Steel</span>
            <span>Frequency</span>
            <span>440Hz Standard</span>
            <span>Origin</span>
            <span>Girona 2024</span>
            <span>Serial</span>
            <span>#882-991-00</span>
          </div>
          <div className="big-number" aria-hidden="true">
            18
          </div>
        </footer>
      </div>

      <div className="play-hint">Vibrational Synthesis Enabled</div>

      <div className="asset-credit sr-only">
        “<a href="https://skfb.ly/6S6QE">Kalimba</a>” by yanix ·{' '}
        <a href="http://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>
      </div>
    </div>
  );
}
