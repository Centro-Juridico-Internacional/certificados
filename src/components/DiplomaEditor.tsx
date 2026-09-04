import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";
import "./DiplomaEditor.css";

// Capas del Diploma 2 (nuevo formato descompuesto)
import d2Fondo from "../assets/SG-SST certificado-04.png";
import d2CornerTL from "../assets/SG-SST certificado-02.png";
import d2CornerBR from "../assets/SG-SST certificado-03.png";
import d2Header from "../assets/SG-SST certificado-08.png";
import d2Seal from "../assets/SG-SST certificado-10.png";
import d2Qr from "../assets/SG-SST certificado-12.png";
// Fondo del Diploma 1 (formato plano anterior)
import d1Fondo from "../assets/diploma-sgsst.png";

// Relación de aspecto del lienzo (A4 apaisado)
const RATIO = 3508 / 2481;

const FUENTES = [
  { label: "Arial", value: "Arial, Helvetica, sans-serif" },
  { label: "Helvetica", value: "Helvetica, Arial, sans-serif" },
  { label: "Verdana", value: "Verdana, Geneva, sans-serif" },
  { label: "Trebuchet MS", value: "'Trebuchet MS', Tahoma, sans-serif" },
  { label: "Tahoma", value: "Tahoma, Geneva, sans-serif" },
  { label: "Calibri", value: "Calibri, 'Segoe UI', sans-serif" },
  { label: "Times New Roman", value: "'Times New Roman', Georgia, serif" },
  { label: "Georgia", value: "Georgia, 'Times New Roman', serif" },
  { label: "Cambria", value: "Cambria, Georgia, serif" },
  { label: "Garamond", value: "Garamond, 'Times New Roman', serif" },
  { label: "Courier New", value: "'Courier New', monospace" },
];
const SANS = FUENTES[0].value;

type LayerType = "image" | "text";

interface Layer {
  id: string;
  type: LayerType;
  name: string;
  x: number; // % del ancho (borde izquierdo)
  y: number; // % del alto (borde superior)
  w: number; // % del ancho
  visible: boolean;
  locked: boolean;
  // imagen
  src?: string;
  fill?: boolean; // ocupa todo el lienzo sin conservar proporción (fondo)
  // texto
  text?: string;
  font?: string;
  size?: number; // cqw
  color?: string;
  weight?: number;
  italic?: boolean;
  align?: "left" | "center" | "right";
}

type Plantilla = "d1" | "d2";

let idCounter = 0;
const uid = (p: string) => `${p}-${++idCounter}`;

const defaultsD2 = (): Layer[] => [
  { id: uid("l"), type: "image", name: "Fondo", src: d2Fondo, fill: true, x: 0, y: 0, w: 100, visible: true, locked: true },
  { id: uid("l"), type: "image", name: "Esquina sup. izq.", src: d2CornerTL, x: 0, y: 0, w: 27.6, visible: true, locked: false },
  { id: uid("l"), type: "image", name: "Esquina inf. der.", src: d2CornerBR, x: 74.2, y: 52.2, w: 25.8, visible: true, locked: false },
  { id: uid("l"), type: "image", name: "Sello", src: d2Seal, x: 77, y: 4, w: 19.6, visible: true, locked: false },
  { id: uid("l"), type: "image", name: "Encabezado", src: d2Header, x: 13, y: 11, w: 52, visible: true, locked: false },
  { id: uid("l"), type: "image", name: "QR / verificación", src: d2Qr, x: 79, y: 30, w: 14.6, visible: true, locked: false },
  { id: uid("l"), type: "text", name: "Nombre / empresa", text: "NOMBRE DE LA EMPRESA", x: 6, y: 35, w: 58, size: 2.6, color: "#16233a", weight: 700, align: "center", font: FUENTES[6].value, visible: true, locked: false },
  { id: uid("l"), type: "text", name: "Cuerpo", text: "Empresa auditada conforme al Decreto 1072 de 2015, evidenciando el cumplimiento de buenas prácticas en el Sistema de Gestión de Seguridad y Salud en el Trabajo (SG-SST).\n\nCertificación expedida con base en la licencia vigente según Resolución No. 24171 del 21 de abril de 2025.", x: 6, y: 50, w: 58, size: 1.5, color: "#16233a", weight: 700, align: "center", font: SANS, visible: true, locked: false },
  { id: uid("l"), type: "text", name: "Firma 1", text: "María Camila Pulgarín Ramírez\nAbogada líder coordinadora", x: 4, y: 82, w: 30, size: 1.35, color: "#16233a", weight: 400, align: "center", font: SANS, visible: true, locked: false },
  { id: uid("l"), type: "text", name: "Firma 2", text: "Stefany Valentina Moreno Valencia\nAuditora SG-SST", x: 52, y: 82, w: 30, size: 1.35, color: "#16233a", weight: 400, align: "center", font: SANS, visible: true, locked: false },
];

const defaultsD1 = (): Layer[] => [
  { id: uid("l"), type: "image", name: "Fondo", src: d1Fondo, fill: true, x: 0, y: 0, w: 100, visible: true, locked: true },
  { id: uid("l"), type: "text", name: "Empresa (título)", text: "", x: 17, y: 47, w: 66, size: 2.3, color: "#14324f", weight: 700, align: "center", font: FUENTES[6].value, visible: true, locked: false },
  { id: uid("l"), type: "text", name: "Cuerpo", text: "Empresa auditada conforme al Decreto 1072 de 2015, evidenciando el cumplimiento de buenas prácticas en el Sistema de Gestión de seguridad y Salud en el Trabajo (SG-SST).\n\nCertificación expedida con base en la licencia vigente según Resolución No. 24171 del 21 de abril de 2025.", x: 18, y: 56, w: 64, size: 1.5, color: "#16233a", weight: 700, align: "center", font: SANS, visible: true, locked: false },
  { id: uid("l"), type: "text", name: "Firma 1", text: "María Camila Pulgarín Ramírez\nAbogada líder coordinadora", x: 25, y: 81, w: 28, size: 1.35, color: "#16233a", weight: 400, align: "center", font: SANS, visible: true, locked: false },
  { id: uid("l"), type: "text", name: "Firma 2", text: "Stefany Valentina Moreno Valencia\nAuditora SG-SST", x: 47, y: 81, w: 28, size: 1.35, color: "#16233a", weight: 400, align: "center", font: SANS, visible: true, locked: false },
];

const defaultsFor = (p: Plantilla) => (p === "d2" ? defaultsD2() : defaultsD1());

const STORAGE_KEY = (p: Plantilla) => `diploma-editor:${p}`;

const cargarLayers = (p: Plantilla): Layer[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY(p));
    if (raw) {
      const parsed = JSON.parse(raw) as Layer[];
      if (Array.isArray(parsed) && parsed.length) {
        // Re-vincula las rutas de imágenes de plantilla (no se guardan blobs de assets)
        return parsed;
      }
    }
  } catch { /* ignora */ }
  return defaultsFor(p);
};

const safeFilename = (raw: string, fallback = "Diploma"): string => {
  if (!raw) return fallback;
  const cleaned = raw
    .normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[/\\:*?"<>|]/g, "").replace(/[^\w\s.-]/g, "")
    .replace(/\s+/g, "_").replace(/_+/g, "_").replace(/^[_.-]+|[_.-]+$/g, "").slice(0, 80);
  return cleaned || fallback;
};

interface DragState {
  mode: "move" | "resize";
  id: string;
  startPX: number;
  startPY: number;
  startX: number;
  startY: number;
  startW: number;
  startSize: number;
  isText: boolean;
}

const DiplomaEditor = () => {
  const [plantilla, setPlantilla] = useState<Plantilla>("d2");
  const [layers, setLayers] = useState<Layer[]>(() => cargarLayers("d2"));
  const [selId, setSelId] = useState<string | null>(null);
  const [capturando, setCapturando] = useState(false);
  const [descargando, setDescargando] = useState(false);
  const canvasRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState | null>(null);

  // Persistencia por plantilla
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY(plantilla), JSON.stringify(layers)); } catch { /* ignora */ }
  }, [layers, plantilla]);

  const cambiarPlantilla = (p: Plantilla) => {
    setPlantilla(p);
    setLayers(cargarLayers(p));
    setSelId(null);
  };

  const sel = useMemo(() => layers.find((l) => l.id === selId) ?? null, [layers, selId]);

  const update = (id: string, patch: Partial<Layer>) =>
    setLayers((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));

  // ─── Interacción de arrastre / redimensionado ───
  const onPointerMove = useCallback((e: PointerEvent) => {
    const d = dragRef.current;
    const canvas = canvasRef.current;
    if (!d || !canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dxPct = ((e.clientX - d.startPX) / rect.width) * 100;
    const dyPct = ((e.clientY - d.startPY) / rect.height) * 100;
    if (d.mode === "move") {
      update(d.id, { x: d.startX + dxPct, y: d.startY + dyPct });
    } else {
      const nuevoW = Math.max(3, d.startW + dxPct);
      if (d.isText) {
        const factor = nuevoW / d.startW;
        update(d.id, { w: nuevoW, size: Math.max(0.4, +(d.startSize * factor).toFixed(2)) });
      } else {
        update(d.id, { w: nuevoW });
      }
    }
  }, []);

  const onPointerUp = useCallback(() => {
    dragRef.current = null;
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerup", onPointerUp);
  }, [onPointerMove]);

  const startDrag = (e: React.PointerEvent, layer: Layer, mode: "move" | "resize") => {
    if (layer.locked) { setSelId(layer.id); return; }
    e.stopPropagation();
    e.preventDefault();
    setSelId(layer.id);
    dragRef.current = {
      mode, id: layer.id,
      startPX: e.clientX, startPY: e.clientY,
      startX: layer.x, startY: layer.y, startW: layer.w,
      startSize: layer.size ?? 1.5, isText: layer.type === "text",
    };
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
  };

  // ─── Acciones de capa ───
  const agregarTexto = () => {
    const l: Layer = { id: uid("l"), type: "text", name: "Texto", text: "Texto nuevo", x: 30, y: 45, w: 40, size: 1.8, color: "#16233a", weight: 400, align: "center", font: SANS, visible: true, locked: false };
    setLayers((prev) => [...prev, l]);
    setSelId(l.id);
  };

  const agregarImagen = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        const l: Layer = { id: uid("l"), type: "image", name: file.name.replace(/\.[^.]+$/, "").slice(0, 24) || "Imagen", src: reader.result, x: 35, y: 40, w: 20, visible: true, locked: false };
        setLayers((prev) => [...prev, l]);
        setSelId(l.id);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const eliminar = (id: string) => {
    setLayers((prev) => prev.filter((l) => l.id !== id));
    if (selId === id) setSelId(null);
  };

  const duplicar = (id: string) => {
    const orig = layers.find((l) => l.id === id);
    if (!orig) return;
    const copia: Layer = { ...orig, id: uid("l"), name: `${orig.name} (copia)`, x: orig.x + 3, y: orig.y + 3, locked: false };
    setLayers((prev) => [...prev, copia]);
    setSelId(copia.id);
  };

  const mover = (id: string, dir: -1 | 1) => {
    setLayers((prev) => {
      const i = prev.findIndex((l) => l.id === id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= prev.length) return prev;
      const arr = [...prev];
      [arr[i], arr[j]] = [arr[j], arr[i]];
      return arr;
    });
  };

  const restablecer = () => {
    if (!confirm("¿Restablecer esta plantilla a su diseño original? Se perderán los cambios.")) return;
    setLayers(defaultsFor(plantilla));
    setSelId(null);
  };

  // ─── Exportar ───
  const exportar = async (tipo: "pdf" | "png") => {
    if (!canvasRef.current) return;
    setDescargando(true);
    setCapturando(true);
    setSelId(null);
    await new Promise((r) => setTimeout(r, 60));
    try {
      const canvas = await html2canvas(canvasRef.current, { scale: 3, useCORS: true, backgroundColor: "#ffffff", logging: false });
      const nombre = safeFilename(plantilla === "d2" ? "Diploma_2" : "Diploma_1");
      if (tipo === "png") {
        const link = document.createElement("a");
        link.download = `${nombre}.png`;
        link.href = canvas.toDataURL("image/png");
        link.click();
      } else {
        const imgData = canvas.toDataURL("image/png");
        const anchoMM = 297;
        const altoMM = anchoMM / RATIO;
        const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: [anchoMM, altoMM] });
        pdf.addImage(imgData, "PNG", 0, 0, anchoMM, altoMM);
        pdf.save(`${nombre}.pdf`);
      }
    } catch (err) {
      console.error("[DiplomaEditor] Error exportando:", err);
      alert("No se pudo exportar. Intente de nuevo.");
    } finally {
      setCapturando(false);
      setDescargando(false);
    }
  };

  return (
    <div className="dip-wrap">
      <header className="dip-head">
        <div>
          <h1>Editor de diplomas</h1>
          <p>Mueve, redimensiona y edita cada elemento del certificado como en Canva. Elige la plantilla, ajusta y descarga en PDF o imagen.</p>
        </div>
        <div className="dip-templates">
          <button className={`dip-tpl ${plantilla === "d1" ? "activo" : ""}`} onClick={() => cambiarPlantilla("d1")}>Diploma 1</button>
          <button className={`dip-tpl ${plantilla === "d2" ? "activo" : ""}`} onClick={() => cambiarPlantilla("d2")}>Diploma 2</button>
        </div>
      </header>

      <div className="dip-toolbar">
        <button className="dip-btn" onClick={agregarTexto}>+ Texto</button>
        <label className="dip-btn">+ Imagen<input type="file" accept="image/*" hidden onChange={agregarImagen} /></label>
        <span className="dip-sep" />
        <button className="dip-btn dip-btn-primary" onClick={() => exportar("pdf")} disabled={descargando}>{descargando ? "Generando..." : "Descargar PDF"}</button>
        <button className="dip-btn" onClick={() => exportar("png")} disabled={descargando}>Descargar PNG</button>
        <span className="dip-sep" />
        <button className="dip-btn dip-btn-ghost" onClick={restablecer}>Restablecer</button>
      </div>

      <div className="dip-main">
        {/* Lienzo */}
        <div className="dip-canvas-area">
          <div className="dip-canvas" ref={canvasRef} onPointerDown={() => setSelId(null)}>
            {layers.map((l) => {
              if (!l.visible) return null;
              const selected = l.id === selId && !capturando;
              const base: React.CSSProperties = {
                position: "absolute",
                left: `${l.x}%`,
                top: `${l.y}%`,
                width: l.fill ? "100%" : `${l.w}%`,
                height: l.fill ? "100%" : undefined,
              };
              if (l.type === "image") {
                return (
                  <div
                    key={l.id}
                    className={`dip-layer ${selected ? "sel" : ""} ${l.locked ? "locked" : ""}`}
                    style={base}
                    onPointerDown={(e) => startDrag(e, l, "move")}
                  >
                    <img src={l.src} alt="" draggable={false} style={{ width: "100%", height: l.fill ? "100%" : "auto", objectFit: l.fill ? "fill" : "contain", display: "block", pointerEvents: "none" }} />
                    {selected && !l.locked && <span className="dip-handle" onPointerDown={(e) => startDrag(e, l, "resize")} />}
                  </div>
                );
              }
              return (
                <div
                  key={l.id}
                  className={`dip-layer dip-text ${selected ? "sel" : ""}`}
                  style={{ ...base, textAlign: l.align, color: l.color, fontFamily: l.font, fontWeight: l.weight, fontStyle: l.italic ? "italic" : "normal", fontSize: `${l.size}cqw`, lineHeight: 1.35, whiteSpace: "pre-wrap" }}
                  onPointerDown={(e) => startDrag(e, l, "move")}
                >
                  {l.text}
                  {selected && <span className="dip-handle" onPointerDown={(e) => startDrag(e, l, "resize")} />}
                </div>
              );
            })}
          </div>
        </div>

        {/* Panel lateral */}
        <aside className="dip-side">
          {/* Capas */}
          <div className="dip-panel">
            <h3>Capas</h3>
            <ul className="dip-layers">
              {[...layers].reverse().map((l) => (
                <li key={l.id} className={l.id === selId ? "sel" : ""} onClick={() => setSelId(l.id)}>
                  <button className="dip-eye" title={l.visible ? "Ocultar" : "Mostrar"} onClick={(e) => { e.stopPropagation(); update(l.id, { visible: !l.visible }); }}>{l.visible ? "👁" : "🚫"}</button>
                  <span className="dip-layer-name">{l.name}{l.locked ? " 🔒" : ""}</span>
                  <button className="dip-mini" title="Subir" onClick={(e) => { e.stopPropagation(); mover(l.id, 1); }}>▲</button>
                  <button className="dip-mini" title="Bajar" onClick={(e) => { e.stopPropagation(); mover(l.id, -1); }}>▼</button>
                </li>
              ))}
            </ul>
          </div>

          {/* Propiedades */}
          <div className="dip-panel">
            <h3>Propiedades</h3>
            {!sel && <p className="dip-empty">Selecciona un elemento en el lienzo o en la lista de capas.</p>}
            {sel && (
              <div className="dip-props">
                <div className="dip-prop-row">
                  <label>Nombre</label>
                  <input type="text" value={sel.name} onChange={(e) => update(sel.id, { name: e.target.value })} />
                </div>

                <div className="dip-grid2">
                  <div className="dip-prop-row"><label>X %</label><input type="number" step={0.5} value={+sel.x.toFixed(1)} onChange={(e) => update(sel.id, { x: Number(e.target.value) })} /></div>
                  <div className="dip-prop-row"><label>Y %</label><input type="number" step={0.5} value={+sel.y.toFixed(1)} onChange={(e) => update(sel.id, { y: Number(e.target.value) })} /></div>
                </div>

                {!sel.fill && (
                  <div className="dip-prop-row">
                    <label>Ancho %</label>
                    <input type="range" min={3} max={100} step={0.5} value={sel.w} onChange={(e) => update(sel.id, { w: Number(e.target.value) })} />
                    <span className="dip-val">{sel.w.toFixed(0)}</span>
                  </div>
                )}

                <div className="dip-prop-row dip-lock">
                  <label><input type="checkbox" checked={sel.locked} onChange={(e) => update(sel.id, { locked: e.target.checked })} /> Bloquear (no mover)</label>
                </div>

                {sel.type === "text" && (
                  <>
                    <div className="dip-prop-row">
                      <label>Texto</label>
                      <textarea rows={4} value={sel.text} onChange={(e) => update(sel.id, { text: e.target.value })} />
                    </div>
                    <div className="dip-prop-row">
                      <label>Tipografía</label>
                      <select value={sel.font} onChange={(e) => update(sel.id, { font: e.target.value })}>
                        {FUENTES.map((f) => <option key={f.label} value={f.value}>{f.label}</option>)}
                      </select>
                    </div>
                    <div className="dip-prop-row">
                      <label>Tamaño</label>
                      <input type="range" min={0.6} max={6} step={0.05} value={sel.size} onChange={(e) => update(sel.id, { size: Number(e.target.value) })} />
                      <span className="dip-val">{sel.size?.toFixed(2)}</span>
                    </div>
                    <div className="dip-grid2">
                      <div className="dip-prop-row"><label>Color</label><input type="color" value={sel.color} onChange={(e) => update(sel.id, { color: e.target.value })} /></div>
                      <div className="dip-prop-row">
                        <label>Alineación</label>
                        <select value={sel.align} onChange={(e) => update(sel.id, { align: e.target.value as Layer["align"] })}>
                          <option value="left">Izquierda</option>
                          <option value="center">Centro</option>
                          <option value="right">Derecha</option>
                        </select>
                      </div>
                    </div>
                    <div className="dip-prop-row dip-lock">
                      <label><input type="checkbox" checked={sel.weight === 700} onChange={(e) => update(sel.id, { weight: e.target.checked ? 700 : 400 })} /> Negrita</label>
                      <label><input type="checkbox" checked={!!sel.italic} onChange={(e) => update(sel.id, { italic: e.target.checked })} /> Cursiva</label>
                    </div>
                  </>
                )}

                <div className="dip-prop-actions">
                  <button className="dip-btn" onClick={() => duplicar(sel.id)}>Duplicar</button>
                  <button className="dip-btn dip-btn-danger" onClick={() => eliminar(sel.id)} disabled={sel.locked}>Eliminar</button>
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};

export default DiplomaEditor;
