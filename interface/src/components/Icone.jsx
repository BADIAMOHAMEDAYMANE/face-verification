// Petites icônes au trait, dessinées sur une grille de 24 x 24
const TRACES = {
  tableau: "M4 4h7v9H4zM13 4h7v5h-7zM13 11h7v9h-7zM4 15h7v5H4z",
  visage:
    "M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M9 9.5v1M15 9.5v1M9 15c1.8 1.4 4.2 1.4 6 0",
  horloge: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3.5 2",
  mesure: "M4 20V4M4 20h16M8.5 16v-4M13 16V8M17.5 16v-6",
  cadenas: "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3M12 14.5v2",
  camera: "M4 8h3.5L9 5.5h6L16.5 8H20v11H4zM12 16.5a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4z",
  importer: "M12 15V4M7.5 8.5 12 4l4.5 4.5M4 15v5h16v-5",
  valide: "M5 12.5l4.5 4.5L19 7.5",
  croix: "M6.5 6.5l11 11M17.5 6.5l-11 11",
  attention: "M12 4.5 21 20H3zM12 10.5v4M12 17v.2",
  info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 8v.2",
  lune: "M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z",
  soleil:
    "M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4",
  corbeille: "M5 7h14M9.5 7V4.5h5V7M7 7l1 13h8l1-13",
  suite: "M5 12h14M13 6l6 6-6 6",
  recommencer: "M5 5v5h5M5.6 10A7.5 7.5 0 1 1 4.5 14",
};

export default function Icone({ nom, taille = 20 }) {
  return (
    <svg
      className="icone"
      width={taille}
      height={taille}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={TRACES[nom]} />
    </svg>
  );
}
