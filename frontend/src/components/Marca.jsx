import React from "react";

export default function Marca() {
  return (
    <span className="marca" aria-label="Nova Chance">
      <span className="marca-simbolo" aria-hidden="true"><span>N</span>C<sup>↗</sup></span>
      <span className="marca-nome" aria-hidden="true">NOVA CHANCE</span>
    </span>
  );
}

export function Geometria() {
  return <div className="geometria" aria-hidden="true"><i /><i /><i /><i /><i /></div>;
}
