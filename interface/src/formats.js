// 0.8061 devient "0,806"
export const formater = (nombre, decimales) => nombre.toFixed(decimales).replace(".", ",");

export const formaterPart = (partie, total) =>
  total === 0 ? "–" : formater((100 * partie) / total, 0) + " %";

export const formaterDate = (date) =>
  new Date(date).toLocaleString("fr-FR", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

export const formaterJour = (date) =>
  new Date(date).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
