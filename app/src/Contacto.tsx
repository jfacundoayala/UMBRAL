// "Abrí tu exposición": an institution's short request. It is saved in the database and Facundo reviews it.
import { useState } from "react";
import { enviarContacto } from "./base";
import { mensajeError } from "./comun";
import { armarContacto, LARGO_CONTACTO, LARGO_CORTO, LARGO_MENSAJE, TIPOS, type Tipo } from "./contactos";
import "./Formularios.css";

export function Contacto() {
  const [lugar, setLugar] = useState("");
  const [tipo, setTipo] = useState<Tipo | null>(null);
  const [ciudad, setCiudad] = useState("");
  const [contacto, setContacto] = useState("");
  const [cuando, setCuando] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [estado, setEstado] = useState<"" | "enviando" | "listo">("");
  const [error, setError] = useState("");

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const c = armarContacto({ lugar, tipo, ciudad, contacto, cuando, mensaje });
    if (typeof c === "string") return setError(c);
    setEstado("enviando");
    try {
      await enviarContacto(c);
      setEstado("listo");
    } catch (err) {
      setEstado("");
      setError(mensajeError(err));
    }
  }

  if (estado === "listo") {
    return (
      <div className="contacto-listo" role="status">
        <h3>Recibimos tu pedido</h3>
        <p>Te escribimos en estos días para armar juntos tu exposición.</p>
      </div>
    );
  }

  return (
    <form className="form-pasos contacto-form" onSubmit={enviar} noValidate>
      <label className="campo">
        <span>Nombre del lugar</span>
        <input value={lugar} onChange={(e) => setLugar(e.target.value)} maxLength={LARGO_CORTO} placeholder="Museo, galería o encuentro" required />
      </label>
      <fieldset className="derechos contacto-tipos">
        <legend>Qué es</legend>
        {TIPOS.map(([valor, texto]) => (
          <label key={valor} className="opcion-derecho">
            <input type="radio" name="tipo" value={valor} checked={tipo === valor} onChange={() => setTipo(valor)} />
            <span>{texto}</span>
          </label>
        ))}
      </fieldset>
      <label className="campo">
        <span>Ciudad</span>
        <input value={ciudad} onChange={(e) => setCiudad(e.target.value)} maxLength={LARGO_CORTO} placeholder="Por ejemplo, Resistencia" required />
      </label>
      <label className="campo">
        <span>Correo o teléfono</span>
        <input value={contacto} onChange={(e) => setContacto(e.target.value)} maxLength={LARGO_CONTACTO} placeholder="Para responderte" required />
      </label>
      <label className="campo">
        <span>Cuándo te gustaría (opcional)</span>
        <input value={cuando} onChange={(e) => setCuando(e.target.value)} maxLength={LARGO_CORTO} placeholder="Por ejemplo, marzo de 2027" />
      </label>
      <label className="campo">
        <span>Algo más (opcional)</span>
        <textarea value={mensaje} onChange={(e) => setMensaje(e.target.value)} maxLength={LARGO_MENSAJE} placeholder="Cuántas obras, cuántos artistas, lo que quieras contarnos." />
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <p>
        <button className="btn lleno" type="submit" disabled={estado === "enviando"}>
          {estado === "enviando" ? "Enviando…" : "Quiero abrir mi exposición"}
        </button>
      </p>
      <p className="contacto-nota">Sumarse no cuesta nada. Usamos estos datos solo para responderte.</p>
    </form>
  );
}
