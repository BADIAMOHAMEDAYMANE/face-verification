// Dessine les visages réellement trouvés par /detect, par-dessus la photo ou la vidéo.
// viewBox + "meet" reproduit object-fit: contain, donc le cadre tombe juste à toute taille.
export default function CadreVisage({ detection }) {
  if (!detection) return null;
  const { width: largeur, height: hauteur, faces } = detection;
  const etat = faces.length === 1 ? "ok" : "plusieurs";

  return (
    <svg
      className="cadre-visage"
      data-etat={etat}
      viewBox={`0 0 ${largeur} ${hauteur}`}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
    >
      {faces.map((face, i) => {
        const [x, y] = [face.x * largeur, face.y * hauteur];
        const [l, h] = [face.width * largeur, face.height * hauteur];
        const c = Math.min(l, h) * 0.22; // longueur des coins
        return (
          <path
            key={i}
            vectorEffect="non-scaling-stroke"
            d={`M${x} ${y + c}V${y}H${x + c}M${x + l - c} ${y}H${x + l}V${y + c}M${x + l} ${y + h - c}V${y + h}H${x + l - c}M${x + c} ${y + h}H${x}V${y + h - c}`}
          />
        );
      })}
    </svg>
  );
}
