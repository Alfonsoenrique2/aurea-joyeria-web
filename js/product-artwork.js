/* ==========================================================================
   Áurea Joyería — Estudio Visual Generativo Único por Pieza (SVG 4:3)
   Genera una ilustración de estudio única, no repetitiva y fiel al metal,
   gema, talla y tipología exacta de cada producto del catálogo.
   ========================================================================== */

const AureaArtwork = (() => {
  const cache = new Map();

  const METAL_PALETTES = {
    yellowGold: { hi: "#FFF3C4", mid: "#E2BA4B", base: "#BA8B1E", dark: "#6E4D07", rim: "#FFE694" },
    champagneGold: { hi: "#FFF9EC", mid: "#EAD8B8", base: "#C7A773", dark: "#7D6239", rim: "#F7EBCE" },
    whiteGold: { hi: "#FFFFFF", mid: "#E4EAF2", base: "#AEB8C7", dark: "#5F6A7A", rim: "#F5F8FC" },
    roseGold: { hi: "#FFECE5", mid: "#EBB7A4", base: "#C47F67", dark: "#7A4331", rim: "#F7D3C5" },
    platinum: { hi: "#FFFFFF", mid: "#DDE4EE", base: "#9CA7B8", dark: "#525D6E", rim: "#EFF3F9" },
    silver: { hi: "#FFFFFF", mid: "#D7DEE8", base: "#97A2B2", dark: "#545E6C", rim: "#EBF0F5" },
    titanium: { hi: "#E3E9F0", mid: "#9AA5B4", base: "#5C6673", dark: "#272D36", rim: "#C4CDD8" },
  };

  const GEM_PALETTES = {
    diamond: { spec: "#FFFFFF", light: "#EAF2FC", mid: "#BCD0EA", deep: "#6F88AA", glow: "rgba(215, 232, 255, 0.45)" },
    emeraldMuzo: { spec: "#A7FFD8", light: "#24C97A", mid: "#0C874B", deep: "#044224", glow: "rgba(22, 194, 110, 0.42)" },
    emeraldChivor: { spec: "#B2FFF0", light: "#2AD1B3", mid: "#0E8E7E", deep: "#054A44", glow: "rgba(32, 209, 179, 0.42)" },
    ruby: { spec: "#FFC4CF", light: "#EB2D53", mid: "#9E0D2B", deep: "#520414", glow: "rgba(220, 38, 75, 0.42)" },
    sapphire: { spec: "#C7DEFF", light: "#3174E0", mid: "#123D8F", deep: "#071E4F", glow: "rgba(49, 116, 224, 0.42)" },
    amethyst: { spec: "#F0D1FF", light: "#9E46DB", mid: "#5C1B8C", deep: "#2E094A", glow: "rgba(158, 70, 219, 0.4)" },
    aquamarine: { spec: "#E8FFFF", light: "#7ADDF0", mid: "#2F96B5", deep: "#135269", glow: "rgba(100, 215, 238, 0.4)" },
    morganite: { spec: "#FFF0EB", light: "#F5B5A4", mid: "#CC7866", deep: "#874336", glow: "rgba(242, 165, 148, 0.4)" },
    citrine: { spec: "#FFF4C4", light: "#F5B633", mid: "#B57308", deep: "#693F00", glow: "rgba(245, 182, 51, 0.4)" },
    blackDiamond: { spec: "#9EABC0", light: "#414A59", mid: "#1E232B", deep: "#080A0D", glow: "rgba(140, 155, 180, 0.25)" },
    onyx: { spec: "#8892A3", light: "#2E343E", mid: "#14181F", deep: "#050608", glow: "rgba(255, 255, 255, 0.16)" },
    pearl: { spec: "#FFFFFF", light: "#FAF3E8", mid: "#DFD0BC", deep: "#A6937C", glow: "rgba(250, 240, 220, 0.35)" },
    nacre: { spec: "#FFFFFF", light: "#F2EFEA", mid: "#CFD6DC", deep: "#8E969E", glow: "rgba(235, 240, 248, 0.32)" },
  };

  const BACKGROUNDS = [
    { a: "#181D26", b: "#0B0E14", accent: "rgba(212,175,55,0.16)" },
    { a: "#1B1816", b: "#0D0B0A", accent: "rgba(232,213,183,0.15)" },
    { a: "#141E1C", b: "#090F0E", accent: "rgba(38,184,120,0.14)" },
    { a: "#171A26", b: "#0A0C12", accent: "rgba(120,165,235,0.14)" },
    { a: "#1F1B18", b: "#0E0C0B", accent: "rgba(212,175,55,0.18)" },
    { a: "#161B20", b: "#090B0E", accent: "rgba(220,226,236,0.13)" },
  ];

  function hashString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }

  function detectMetal(product) {
    const text = `${product.name} ${product.material}`.toLowerCase();
    if (text.includes("rosado") || text.includes("rosa")) return "roseGold";
    if (text.includes("platino")) return "platinum";
    if (text.includes("oro blanco")) return "whiteGold";
    if (text.includes("champagne") || text.includes("champán")) return "champagneGold";
    if (text.includes("plata") || text.includes("rodio") || text.includes("rodinada")) return "silver";
    if (text.includes("titanio") || text.includes("acero")) return "titanium";
    return "yellowGold";
  }

  function detectGem(product) {
    const text = `${product.name} ${product.material} ${product.description}`.toLowerCase();
    if (text.includes("chivor")) return "emeraldChivor";
    if (text.includes("esmeralda") || text.includes("muzo")) return "emeraldMuzo";
    if (text.includes("rubí") || text.includes("rubi")) return "ruby";
    if (text.includes("zafiro")) return "sapphire";
    if (text.includes("amatista")) return "amethyst";
    if (text.includes("aguamarina")) return "aquamarine";
    if (text.includes("morganita")) return "morganite";
    if (text.includes("citrino") || text.includes("cuarzo champagne")) return "citrine";
    if (text.includes("diamante negro")) return "blackDiamond";
    if (text.includes("ónix") || text.includes("onix")) return "onyx";
    if (text.includes("perla")) return "pearl";
    if (text.includes("nácar") || text.includes("nacar") || text.includes("madreperla")) return "nacre";
    return "diamond";
  }

  function detectCut(product) {
    const text = `${product.name} ${product.material} ${product.description}`.toLowerCase();
    if (text.includes("oval")) return "oval";
    if (text.includes("pera") || text.includes("lágrima") || text.includes("gota")) return "pear";
    if (text.includes("esmeralda") && (text.includes("talla") || text.includes("octogonal"))) return "emerald";
    if (text.includes("baguette")) return "emerald";
    if (text.includes("princesa") || text.includes("cuadrada") || text.includes("cuadrado")) return "princess";
    if (text.includes("cojín") || text.includes("cojin")) return "cushion";
    if (text.includes("marquise") || text.includes("navette")) return "marquise";
    if (text.includes("perla")) return "pearl";
    return "round";
  }

  function detectArtType(product) {
    if (product.artType) return product.artType;
    const sub = product.subcategory.toLowerCase();
    const name = product.name.toLowerCase();

    if (product.category === "anillos") {
      if (sub.includes("compromiso")) {
        if (name.includes("halo")) return "ring_halo";
        if (name.includes("trilog") || name.includes("tres piedras")) return "ring_trilogy";
        return "ring_solitaire";
      }
      if (sub.includes("matrimonio") || sub.includes("alianza")) return "ring_band";
      if (sub.includes("churumbela") || sub.includes("eternidad")) return "ring_eternity";
      if (sub.includes("sello")) return "ring_signet";
      if (sub.includes("grado")) return "ring_signet";
      if (sub.includes("cóctel") || sub.includes("fiesta")) return "ring_cocktail";
      if (sub.includes("ajustable") || sub.includes("midi")) return "ring_open";
      return "ring_solitaire";
    }
    if (product.category === "collares") {
      if (sub.includes("cadenas solas")) return "chain";
      if (sub.includes("gargantillas") || sub.includes("chokers")) return "necklace_choker";
      if (sub.includes("perlas") || sub.includes("ópera")) return "necklace_strand";
      if (sub.includes("corbatero")) return "necklace_lariat";
      if (sub.includes("rosario") || sub.includes("decenario")) return "necklace_rosary";
      return "necklace_pendant";
    }
    if (product.category === "aretes") {
      if (sub.includes("candongas")) return "earrings_hoop";
      if (sub.includes("largos") || sub.includes("colgantes")) return "earrings_drop";
      if (sub.includes("trepadores") || sub.includes("ear cuff")) return "ear_cuff";
      if (sub.includes("piercing")) return "piercing";
      return "earrings_stud";
    }
    if (product.category === "pulseras") {
      if (sub.includes("conjuntos") || sub.includes("dúo") || sub.includes("trío")) return "set_jewelry";
      if (sub.includes("tenis")) return "bracelet_tennis";
      if (sub.includes("brazaletes") || sub.includes("semanarios")) return "bracelet_bangle";
      if (sub.includes("esclavas")) return "bracelet_id";
      if (sub.includes("hilo")) return "bracelet_cord";
      if (sub.includes("tobillera")) return "anklet";
      return "bracelet_chain";
    }
    if (product.category === "relojes") {
      if (sub.includes("correas")) return "watch_strap";
      if (sub.includes("piedras") || sub.includes("sueltas")) return "loose_gem";
      return "watch";
    }
    if (sub.includes("inversión") || sub.includes("lingotes")) return "ingot";
    if (sub.includes("cuidado") || sub.includes("joyeros")) return "care_box";
    if (sub.includes("infantil") || sub.includes("bebé")) return name.includes("arete") ? "earrings_stud" : "bracelet_id";
    return "cufflinks";
  }

  function drawGem(cx, cy, r, cut, gemKey, uid, angle = 0) {
    const g = GEM_PALETTES[gemKey] || GEM_PALETTES.diamond;
    const gId = `gem_${uid}`;
    let defs = `
      <radialGradient id="${gId}" cx="35%" cy="30%" r="72%">
        <stop offset="0%" stop-color="${g.spec}"/>
        <stop offset="28%" stop-color="${g.light}"/>
        <stop offset="68%" stop-color="${g.mid}"/>
        <stop offset="100%" stop-color="${g.deep}"/>
      </radialGradient>
    `;

    let shape = "";
    if (cut === "pearl" || gemKey === "pearl" || gemKey === "nacre") {
      shape = `
        <circle cx="0" cy="0" r="${r}" fill="url(#${gId})" stroke="rgba(255,255,255,0.45)" stroke-width="1"/>
        <ellipse cx="${-r * 0.3}" cy="${-r * 0.3}" rx="${r * 0.28}" ry="${r * 0.16}" transform="rotate(-35 ${-r * 0.3} ${-r * 0.3})" fill="#FFFFFF" opacity="0.82"/>
      `;
    } else if (cut === "oval") {
      const rx = r * 0.82;
      const ry = r * 1.15;
      shape = `
        <ellipse cx="0" cy="0" rx="${rx}" ry="${ry}" fill="url(#${gId})" stroke="${g.spec}" stroke-width="1.2"/>
        <ellipse cx="0" cy="0" rx="${rx * 0.56}" ry="${ry * 0.56}" fill="none" stroke="${g.spec}" stroke-width="0.9" opacity="0.7"/>
        <line x1="0" y1="${-ry}" x2="0" y2="${-ry * 0.56}" stroke="${g.spec}" stroke-width="0.8" opacity="0.65"/>
        <line x1="0" y1="${ry}" x2="0" y2="${ry * 0.56}" stroke="${g.spec}" stroke-width="0.8" opacity="0.65"/>
        <line x1="${-rx}" y1="0" x2="${-rx * 0.56}" y2="0" stroke="${g.spec}" stroke-width="0.8" opacity="0.65"/>
        <line x1="${rx}" y1="0" x2="${rx * 0.56}" y2="0" stroke="${g.spec}" stroke-width="0.8" opacity="0.65"/>
        <circle cx="${-rx * 0.3}" cy="${-ry * 0.35}" r="${r * 0.14}" fill="#FFFFFF" opacity="0.85"/>
      `;
    } else if (cut === "emerald") {
      const w = r * 0.86;
      const h = r * 1.14;
      const c = r * 0.26;
      const pts = `${-w + c},${-h} ${w - c},${-h} ${w},${-h + c} ${w},${h - c} ${w - c},${h} ${-w + c},${h} ${-w},${h - c} ${-w},${-h + c}`;
      const iw = w * 0.56;
      const ih = h * 0.6;
      const ic = c * 0.55;
      const ipts = `${-iw + ic},${-ih} ${iw - ic},${-ih} ${iw},${-ih + ic} ${iw},${ih - ic} ${iw - ic},${ih} ${-iw + ic},${ih} ${-iw},${ih - ic} ${-iw},${-ih + ic}`;
      shape = `
        <polygon points="${pts}" fill="url(#${gId})" stroke="${g.spec}" stroke-width="1.2"/>
        <polygon points="${ipts}" fill="none" stroke="${g.spec}" stroke-width="1" opacity="0.72"/>
        <line x1="${-w + c}" y1="${-h}" x2="${-iw + ic}" y2="${-ih}" stroke="${g.spec}" stroke-width="0.8" opacity="0.65"/>
        <line x1="${w - c}" y1="${-h}" x2="${iw - ic}" y2="${-ih}" stroke="${g.spec}" stroke-width="0.8" opacity="0.65"/>
        <line x1="${w - c}" y1="${h}" x2="${iw - ic}" y2="${ih}" stroke="${g.spec}" stroke-width="0.8" opacity="0.65"/>
        <line x1="${-w + c}" y1="${h}" x2="${-iw + ic}" y2="${ih}" stroke="${g.spec}" stroke-width="0.8" opacity="0.65"/>
        <polygon points="${-iw * 0.6},${-ih * 0.55} ${iw * 0.2},${-ih * 0.55} ${-iw * 0.25},${-ih * 0.1}" fill="#FFFFFF" opacity="0.5"/>
      `;
    } else if (cut === "princess" || cut === "cushion") {
      const rx = cut === "cushion" ? r * 0.28 : r * 0.08;
      const s = r * 0.94;
      shape = `
        <rect x="${-s}" y="${-s}" width="${s * 2}" height="${s * 2}" rx="${rx}" fill="url(#${gId})" stroke="${g.spec}" stroke-width="1.2"/>
        <rect x="${-s * 0.55}" y="${-s * 0.55}" width="${s * 1.1}" height="${s * 1.1}" rx="${rx * 0.5}" fill="none" stroke="${g.spec}" stroke-width="0.9" opacity="0.75"/>
        <line x1="${-s}" y1="${-s}" x2="${s}" y2="${s}" stroke="${g.spec}" stroke-width="0.75" opacity="0.5"/>
        <line x1="${s}" y1="${-s}" x2="${-s}" y2="${s}" stroke="${g.spec}" stroke-width="0.75" opacity="0.5"/>
      `;
    } else if (cut === "pear") {
      const p = `M 0,${-r * 1.25} C ${r * 0.55},${-r * 0.45} ${r * 0.95},${r * 0.25} ${r * 0.78},${r * 0.78} A ${r * 0.85} ${r * 0.85} 0 0 1 ${-r * 0.78},${r * 0.78} C ${-r * 0.95},${r * 0.25} ${-r * 0.55},${-r * 0.45} 0,${-r * 1.25} Z`;
      shape = `
        <path d="${p}" fill="url(#${gId})" stroke="${g.spec}" stroke-width="1.2"/>
        <path d="M 0,${-r * 0.78} C ${r * 0.3},${-r * 0.2} ${r * 0.48},${r * 0.25} 0,${r * 0.65} C ${-r * 0.48},${r * 0.25} ${-r * 0.3},${-r * 0.2} 0,${-r * 0.78} Z" fill="none" stroke="${g.spec}" stroke-width="0.9" opacity="0.75"/>
      `;
    } else if (cut === "marquise") {
      const p = `M 0,${-r * 1.32} Q ${r * 0.95},0 0,${r * 1.32} Q ${-r * 0.95},0 0,${-r * 1.32} Z`;
      shape = `
        <path d="${p}" fill="url(#${gId})" stroke="${g.spec}" stroke-width="1.2"/>
        <line x1="0" y1="${-r * 1.25}" x2="0" y2="${r * 1.25}" stroke="${g.spec}" stroke-width="0.8" opacity="0.6"/>
        <line x1="${-r * 0.48}" y1="0" x2="${r * 0.48}" y2="0" stroke="${g.spec}" stroke-width="0.8" opacity="0.6"/>
      `;
    } else {
      const oct = Array.from({ length: 8 }, (_, idx) => {
        const a = (idx * Math.PI) / 4;
        return `${(Math.cos(a) * r * 0.56).toFixed(1)},${(Math.sin(a) * r * 0.56).toFixed(1)}`;
      }).join(" ");
      const rays = Array.from({ length: 8 }, (_, idx) => {
        const a = (idx * Math.PI) / 4;
        return `<line x1="${(Math.cos(a) * r * 0.56).toFixed(1)}" y1="${(Math.sin(a) * r * 0.56).toFixed(1)}" x2="${(Math.cos(a) * r).toFixed(1)}" y2="${(Math.sin(a) * r).toFixed(1)}" stroke="${g.spec}" stroke-width="0.75" opacity="0.68"/>`;
      }).join("");
      shape = `
        <circle cx="0" cy="0" r="${r}" fill="url(#${gId})" stroke="${g.spec}" stroke-width="1.2"/>
        <polygon points="${oct}" fill="none" stroke="${g.spec}" stroke-width="0.9" opacity="0.78"/>
        ${rays}
        <circle cx="${-r * 0.3}" cy="${-r * 0.3}" r="${r * 0.14}" fill="#FFFFFF" opacity="0.88"/>
      `;
    }

    return {
      defs,
      svg: `
        <g transform="translate(${cx},${cy}) rotate(${angle})">
          <circle cx="0" cy="0" r="${r * 1.55}" fill="${g.glow}" filter="url(#softGlow)"/>
          ${shape}
        </g>
      `,
    };
  }

  function renderProductSVG(product) {
    const seed = hashString(product.id || product.name);
    const metalKey = detectMetal(product);
    const gemKey = detectGem(product);
    const cut = detectCut(product);
    const artType = detectArtType(product);
    const m = METAL_PALETTES[metalKey];
    const mAlt = METAL_PALETTES[metalKey === "whiteGold" ? "yellowGold" : "whiteGold"];
    const bg = BACKGROUNDS[seed % BACKGROUNDS.length];

    const spotX = 32 + (seed % 36);
    const spotY = 26 + ((seed >> 3) % 30);
    const tilt = ((seed % 19) - 9) * 0.7;
    const scale = 0.94 + ((seed % 11) * 0.012);
    const nameLower = product.name.toLowerCase();
    const textAll = `${nameLower} ${product.material.toLowerCase()} ${product.description.toLowerCase()}`;

    let extraDefs = "";
    let body = "";

    const addGem = (cx, cy, r, cCut, gKey, ang = 0) => {
      const uid = `${seed}_${Math.round(cx)}_${Math.round(cy)}_${Math.round(r * 10)}`;
      const g = drawGem(cx, cy, r, cCut, gKey, uid, ang);
      extraDefs += g.defs;
      return g.svg;
    };

    const mGrad = "url(#metalMain)";
    const mAltGrad = "url(#metalAlt)";
    const mRim = m.rim;

    if (artType === "ring_solitaire" || artType === "ring_halo" || artType === "ring_trilogy" || artType === "ring_cocktail" || artType === "ring_open") {
      const bandThick = artType === "ring_cocktail" ? 22 : 16 + (seed % 5);
      const isPave = textAll.includes("pavé") || textAll.includes("pave") || textAll.includes("trenzado");
      const isBezel = textAll.includes("bisel");
      const isSixProng = textAll.includes("seis garras") || textAll.includes("tiffany");
      const isCathedral = textAll.includes("catedral");
      const gemSize = artType === "ring_cocktail" ? 50 : 32 + (seed % 10);

      if (artType === "ring_open") {
        body += `
          <g transform="translate(400,315) rotate(${tilt}) scale(${scale})">
            <path d="M -95,-35 A 125 96 0 1 0 95,-35" fill="none" stroke="${mGrad}" stroke-width="${bandThick}" stroke-linecap="round"/>
            <path d="M -88,-31 A 118 89 0 1 0 88,-31" fill="none" stroke="${mRim}" stroke-width="2" opacity="0.5"/>
            ${addGem(-82, -45, 21, cut === "round" ? "pearl" : cut, gemKey)}
            ${addGem(82, -45, 21, cut === "round" ? "pearl" : cut, gemKey)}
          </g>
        `;
      } else {
        body += `
          <g transform="translate(400,335) rotate(${tilt}) scale(${scale})">
            <ellipse cx="0" cy="40" rx="126" ry="96" fill="none" stroke="${mGrad}" stroke-width="${bandThick}"/>
            <ellipse cx="0" cy="40" rx="${126 - bandThick * 0.35}" ry="${96 - bandThick * 0.35}" fill="none" stroke="${mRim}" stroke-width="2" opacity="0.55"/>
            ${isCathedral ? `<path d="M -56,-42 Q -28,-66 0,-72 Q 28,-66 56,-42" fill="none" stroke="${mGrad}" stroke-width="10"/>` : ""}
        `;

        if (isPave) {
          for (let i = -4; i <= 4; i++) {
            if (Math.abs(i) <= 1) continue;
            body += addGem(i * 22, -46 + Math.abs(i) * 4, 6, "round", "diamond");
          }
        }

        if (artType === "ring_halo") {
          const haloCount = textAll.includes("doble halo") ? 20 : 14;
          const hr = gemSize + 15;
          for (let i = 0; i < haloCount; i++) {
            const a = (i * 2 * Math.PI) / haloCount;
            body += addGem(Math.cos(a) * hr, -68 + Math.sin(a) * (hr * 0.86), 7.5, "round", "diamond");
          }
          if (textAll.includes("doble halo")) {
            const hr2 = hr + 14;
            for (let i = 0; i < 22; i++) {
              const a = (i * 2 * Math.PI) / 22;
              body += addGem(Math.cos(a) * hr2, -68 + Math.sin(a) * (hr2 * 0.86), 5.5, "round", "diamond");
            }
          }
        }

        if (artType === "ring_trilogy") {
          const sideGem = textAll.includes("zafiro") ? "sapphire" : "diamond";
          const sideCut = textAll.includes("baguette") ? "emerald" : textAll.includes("pera") ? "pear" : "round";
          body += addGem(-52, -60, 19, sideCut, sideGem, -12);
          body += addGem(52, -60, 19, sideCut, sideGem, 12);
        }

        if (isBezel) {
          body += `<circle cx="0" cy="-68" r="${gemSize + 7}" fill="${mGrad}" stroke="${mRim}" stroke-width="2"/>`;
        } else {
          const prongs = isSixProng ? 6 : 4;
          for (let i = 0; i < prongs; i++) {
            const a = (i * 2 * Math.PI) / prongs + Math.PI / 4;
            body += `<circle cx="${(Math.cos(a) * (gemSize + 3)).toFixed(1)}" cy="${(-68 + Math.sin(a) * (gemSize + 3)).toFixed(1)}" r="4.5" fill="${mGrad}" stroke="${mRim}" stroke-width="1"/>`;
          }
        }

        body += addGem(0, -68, gemSize, cut, gemKey);
        body += `</g>`;
      }
    } else if (artType === "ring_band" || artType === "ring_eternity") {
      const isBicolor = textAll.includes("bicolor") || textAll.includes("sol y mar");
      const isSatin = textAll.includes("satinada") || textAll.includes("milgrain");
      const isEngraved = textAll.includes("grabada") || textAll.includes("trenzada") || textAll.includes("facetas") || textAll.includes("huella");
      const hasDiamonds = artType === "ring_eternity" || textAll.includes("diamante") || textAll.includes("pavé") || textAll.includes("canal");
      const showPair = textAll.includes("dúo") || textAll.includes("par") || (artType === "ring_band" && seed % 2 === 0);

      body += `<g transform="translate(400,315) rotate(${tilt}) scale(${scale})">`;
      if (showPair) {
        body += `
          <g transform="translate(-62, 16) rotate(-14)">
            <ellipse cx="0" cy="0" rx="108" ry="64" fill="none" stroke="${mGrad}" stroke-width="24"/>
            <ellipse cx="0" cy="0" rx="96" ry="52" fill="none" stroke="${mRim}" stroke-width="2" opacity="0.5"/>
          </g>
        `;
      }
      const ox = showPair ? 62 : 0;
      const oy = showPair ? -12 : 0;
      body += `
        <g transform="translate(${ox}, ${oy}) rotate(${showPair ? 12 : 0})">
          <ellipse cx="0" cy="0" rx="116" ry="70" fill="none" stroke="${mGrad}" stroke-width="26"/>
          ${isBicolor ? `<ellipse cx="0" cy="0" rx="116" ry="70" fill="none" stroke="${mAltGrad}" stroke-width="11"/>` : ""}
          <ellipse cx="0" cy="0" rx="104" ry="58" fill="none" stroke="${mRim}" stroke-width="2" opacity="0.6"/>
      `;
      if (isEngraved || isSatin) {
        body += `<ellipse cx="0" cy="0" rx="116" ry="70" fill="none" stroke="${m.dark}" stroke-width="3" stroke-dasharray="6 8" opacity="0.65"/>`;
      }
      if (hasDiamonds) {
        const count = artType === "ring_eternity" ? 16 : textAll.includes("tres") ? 3 : 9;
        for (let i = 0; i < count; i++) {
          const a = artType === "ring_eternity" ? (i * 2 * Math.PI) / count : -0.9 + (i * 1.8) / Math.max(1, count - 1) - Math.PI / 2;
          const x = Math.cos(a) * 116;
          const y = Math.sin(a) * 70;
          const sGem = textAll.includes("alternancia") && i % 2 === 1 ? "emeraldMuzo" : gemKey;
          body += addGem(x, y, artType === "ring_eternity" ? 9 : 7.5, textAll.includes("baguette") ? "emerald" : "round", sGem);
        }
      }
      body += `</g></g>`;
    } else if (artType === "ring_signet") {
      const isSquare = textAll.includes("cuadrado") || textAll.includes("octogonal") || textAll.includes("ejecutivo");
      body += `
        <g transform="translate(400,320) rotate(${tilt}) scale(${scale})">
          <ellipse cx="0" cy="36" rx="118" ry="86" fill="none" stroke="${mGrad}" stroke-width="30"/>
          <ellipse cx="0" cy="36" rx="104" ry="72" fill="none" stroke="${mRim}" stroke-width="2" opacity="0.5"/>
          <g transform="translate(0,-48)">
            ${
              isSquare
                ? `<rect x="-54" y="-38" width="108" height="76" rx="12" fill="${mGrad}" stroke="${mRim}" stroke-width="2.5"/>`
                : `<ellipse cx="0" cy="0" rx="58" ry="42" fill="${mGrad}" stroke="${mRim}" stroke-width="2.5"/>`
            }
            ${addGem(0, 0, 27, isSquare ? "emerald" : "oval", gemKey === "diamond" ? "onyx" : gemKey)}
          </g>
        </g>
      `;
    } else if (artType === "chain") {
      const isCubana = textAll.includes("cubana") || textAll.includes("barbada");
      const isSnake = textAll.includes("ratón") || textAll.includes("espiga");
      body += `<g transform="translate(400,300) rotate(${tilt}) scale(${scale})">`;
      if (isSnake) {
        body += `
          <path d="M -210,-165 C -170,125 170,125 210,-165" fill="none" stroke="${mGrad}" stroke-width="18" stroke-linecap="round"/>
          <path d="M -204,-165 C -165,116 165,116 204,-165" fill="none" stroke="${mRim}" stroke-width="3" opacity="0.65"/>
        `;
      } else {
        const links = isCubana ? 18 : 26;
        const w = isCubana ? 34 : 22;
        const h = isCubana ? 20 : 12;
        for (let i = 0; i < links; i++) {
          const t = i / (links - 1);
          const x = -200 + t * 400;
          const y = -150 + Math.sin(t * Math.PI) * 245;
          const ang = ((t - 0.5) * 90);
          const stretch = !isCubana && i % 4 === 0 ? 1.55 : 1;
          body += `<rect x="${(x - (w * stretch) / 2).toFixed(1)}" y="${(y - h / 2).toFixed(1)}" width="${(w * stretch).toFixed(1)}" height="${h}" rx="${h / 2}" transform="rotate(${ang.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="none" stroke="${mGrad}" stroke-width="${isCubana ? 9 : 5.5}"/>`;
        }
      }
      body += `</g>`;
    } else if (artType === "necklace_pendant" || artType === "necklace_choker" || artType === "necklace_lariat" || artType === "necklace_strand" || artType === "necklace_rosary") {
      body += `<g transform="translate(400,290) scale(${scale})">`;
      if (artType === "necklace_choker") {
        body += `<path d="M -185,-95 Q 0,45 185,-95" fill="none" stroke="${mGrad}" stroke-width="${textAll.includes("espiga") ? 18 : 9}"/>`;
        if (textAll.includes("rivière") || textAll.includes("tenis") || textAll.includes("estrellas")) {
          for (let i = 0; i <= 14; i++) {
            const t = i / 14;
            const x = -175 + t * 350;
            const y = -90 + Math.sin(t * Math.PI) * 95;
            body += addGem(x, y, 10, "round", gemKey);
          }
        }
      } else if (artType === "necklace_strand" || artType === "necklace_rosary") {
        const count = artType === "necklace_rosary" ? 26 : 22;
        for (let i = 0; i < count; i++) {
          const t = i / (count - 1);
          const x = -185 + t * 370;
          const y = -165 + Math.sin(t * Math.PI) * 245;
          const isStation = textAll.includes("estaciones") && i % 4 !== 0;
          if (!isStation) {
            body += addGem(x, y, artType === "necklace_rosary" ? 9 : 13, "pearl", artType === "necklace_rosary" && gemKey === "diamond" ? "pearl" : gemKey);
          } else {
            body += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="${mGrad}"/>`;
          }
        }
        if (artType === "necklace_rosary") {
          body += `
            <line x1="0" y1="82" x2="0" y2="175" stroke="${mGrad}" stroke-width="5"/>
            <line x1="-26" y1="120" x2="26" y2="120" stroke="${mGrad}" stroke-width="5"/>
          `;
        } else if (textAll.includes("esmeralda")) {
          body += addGem(0, 95, 28, "emerald", "emeraldMuzo");
        }
      } else {
        body += `<path d="M -185,-185 L 0,32 L 185,-185" fill="none" stroke="${mGrad}" stroke-width="4.5" stroke-dasharray="6 4"/>`;
        if (artType === "necklace_lariat") {
          body += `<line x1="0" y1="32" x2="0" y2="145" stroke="${mGrad}" stroke-width="4"/>`;
          body += addGem(0, 150, 22, cut, gemKey);
        } else if (textAll.includes("cruz")) {
          body += `
            <rect x="-8" y="38" width="16" height="92" rx="4" fill="${mGrad}"/>
            <rect x="-36" y="64" width="72" height="16" rx="4" fill="${mGrad}"/>
            ${addGem(0, 72, 10, "round", "diamond")}
          `;
        } else if (textAll.includes("medalla") || textAll.includes("relicario") || textAll.includes("zodiaco") || textAll.includes("escapulario")) {
          body += `<circle cx="0" cy="86" r="46" fill="${mGrad}" stroke="${mRim}" stroke-width="3"/>`;
          body += `<circle cx="0" cy="86" r="36" fill="none" stroke="${m.dark}" stroke-width="1.5" opacity="0.65"/>`;
          body += addGem(0, 86, 14, "round", gemKey);
        } else {
          body += `<circle cx="0" cy="40" r="8" fill="none" stroke="${mGrad}" stroke-width="3.5"/>`;
          body += addGem(0, 92, 36, cut, gemKey);
        }
      }
      body += `</g>`;
    } else if (artType === "earrings_stud" || artType === "earrings_hoop" || artType === "earrings_drop" || artType === "ear_cuff" || artType === "piercing") {
      body += `<g transform="translate(400,300) rotate(${tilt * 0.5}) scale(${scale})">`;
      if (artType === "earrings_stud") {
        [-88, 88].forEach((ox) => {
          body += `
            <circle cx="${ox}" cy="0" r="46" fill="${mGrad}" stroke="${mRim}" stroke-width="2" opacity="0.9"/>
            ${addGem(ox, 0, 34, cut, gemKey)}
          `;
        });
      } else if (artType === "earrings_hoop") {
        const hoopR = textAll.includes("grandes") ? 88 : textAll.includes("huggies") ? 52 : 70;
        const thick = textAll.includes("gruesas") ? 20 : 12;
        [-102, 102].forEach((ox, idx) => {
          body += `
            <ellipse cx="${ox}" cy="0" rx="${hoopR * 0.85}" ry="${hoopR}" fill="none" stroke="${mGrad}" stroke-width="${thick}" transform="rotate(${idx === 0 ? -12 : 12} ${ox} 0)"/>
          `;
          if (textAll.includes("pavé") || textAll.includes("diamante")) {
            for (let k = -3; k <= 3; k++) {
              body += addGem(ox + (idx === 0 ? 34 : -34), k * 16, 6.5, "round", "diamond");
            }
          }
        });
      } else if (artType === "earrings_drop") {
        [-88, 88].forEach((ox) => {
          body += `
            <circle cx="${ox}" cy="-95" r="14" fill="${mGrad}"/>
            <line x1="${ox}" y1="-81" x2="${ox}" y2="18" stroke="${mGrad}" stroke-width="4"/>
            ${addGem(ox, -95, 10, "round", "diamond")}
            ${addGem(ox, 55, 34, cut === "round" ? "pear" : cut, gemKey)}
          `;
        });
      } else {
        body += `
          <path d="M -55,-85 A 85 85 0 1 1 -55,85" fill="none" stroke="${mGrad}" stroke-width="18" stroke-linecap="round"/>
          ${addGem(30, -35, 12, "round", gemKey)}
          ${addGem(40, 0, 12, "round", gemKey)}
          ${addGem(30, 35, 12, "round", gemKey)}
        `;
      }
      body += `</g>`;
    } else if (artType === "bracelet_chain" || artType === "bracelet_id" || artType === "bracelet_bangle" || artType === "bracelet_tennis" || artType === "bracelet_cord" || artType === "anklet" || artType === "set_jewelry") {
      body += `<g transform="translate(400,305) rotate(${tilt}) scale(${scale})">`;
      if (artType === "set_jewelry") {
        body += `
          <path d="M -160,-150 L 0,-25 L 160,-150" fill="none" stroke="${mGrad}" stroke-width="4"/>
          ${addGem(0, 18, 28, cut, gemKey)}
          ${addGem(-120, 75, 22, cut, gemKey)}
          ${addGem(120, 75, 22, cut, gemKey)}
        `;
      } else if (artType === "bracelet_tennis") {
        body += `<ellipse cx="0" cy="0" rx="168" ry="88" fill="none" stroke="${mGrad}" stroke-width="14"/>`;
        for (let i = 0; i < 20; i++) {
          const a = (i * 2 * Math.PI) / 20;
          const sGem = textAll.includes("esmeralda") && i % 2 === 1 ? "emeraldMuzo" : gemKey;
          body += addGem(Math.cos(a) * 168, Math.sin(a) * 88, 10.5, "round", sGem);
        }
      } else if (artType === "bracelet_cord") {
        body += `<ellipse cx="0" cy="0" rx="158" ry="82" fill="none" stroke="#8C1E26" stroke-width="10"/>`;
        for (let i = -2; i <= 2; i++) {
          body += `<circle cx="${i * 28}" cy="82" r="14" fill="${mGrad}" stroke="${mRim}" stroke-width="1.5"/>`;
        }
        if (gemKey !== "diamond") body += addGem(0, 82, 16, cut, gemKey);
      } else {
        const rings = textAll.includes("semanario") ? 4 : 1;
        for (let k = 0; k < rings; k++) {
          body += `<ellipse cx="0" cy="${(k - 1.5) * 12}" rx="165" ry="82" fill="none" stroke="${mGrad}" stroke-width="${rings > 1 ? 8 : 22}"/>`;
        }
        if (artType === "bracelet_id") {
          body += `<rect x="-66" y="64" width="132" height="32" rx="10" fill="${mGrad}" stroke="${mRim}" stroke-width="2"/>`;
        }
      }
      body += `</g>`;
    } else if (artType === "watch" || artType === "watch_strap") {
      const strapColor = textAll.includes("cuero") || textAll.includes("aligátor") ? "#4A2C1D" : textAll.includes("silicona") ? "#1B2028" : m.base;
      body += `
        <g transform="translate(400,300) rotate(${tilt * 0.6}) scale(${scale})">
          <rect x="-56" y="-215" width="112" height="430" rx="22" fill="${strapColor}" stroke="${m.dark}" stroke-width="3"/>
          <circle cx="0" cy="0" r="118" fill="${mGrad}" stroke="${mRim}" stroke-width="3"/>
          <rect x="115" y="-14" width="18" height="28" rx="4" fill="${mGrad}"/>
          <circle cx="0" cy="0" r="98" fill="${textAll.includes("perla") || textAll.includes("nácar") ? "#EFEAE0" : "#121720"}" stroke="${m.base}" stroke-width="2"/>
          ${Array.from({ length: 12 }, (_, i) => {
            const a = (i * Math.PI) / 6;
            return `<line x1="${(Math.cos(a) * 80).toFixed(1)}" y1="${(Math.sin(a) * 80).toFixed(1)}" x2="${(Math.cos(a) * 90).toFixed(1)}" y2="${(Math.sin(a) * 90).toFixed(1)}" stroke="${m.hi}" stroke-width="3"/>`;
          }).join("")}
          <line x1="0" y1="0" x2="-46" y2="-38" stroke="${m.hi}" stroke-width="5" stroke-linecap="round"/>
          <line x1="0" y1="0" x2="54" y2="-52" stroke="${m.hi}" stroke-width="3.5" stroke-linecap="round"/>
          <circle cx="0" cy="0" r="7" fill="${m.hi}"/>
          ${textAll.includes("esmeralda") ? addGem(135, 95, 28, "emerald", "emeraldMuzo") : ""}
        </g>
      `;
    } else if (artType === "loose_gem") {
      body += `
        <g transform="translate(400,300) scale(${scale * 1.15})">
          ${addGem(0, 0, 88, cut, gemKey, tilt)}
        </g>
      `;
    } else if (artType === "ingot") {
      const isCoin = textAll.includes("moneda");
      body += `<g transform="translate(400,300) rotate(${tilt * 0.6}) scale(${scale})">`;
      if (isCoin) {
        body += `
          <circle cx="0" cy="0" r="115" fill="${mGrad}" stroke="${mRim}" stroke-width="4"/>
          <circle cx="0" cy="0" r="95" fill="none" stroke="${m.dark}" stroke-width="2" stroke-dasharray="5 5"/>
          <text x="0" y="10" text-anchor="middle" fill="${m.dark}" font-family="Georgia,serif" font-size="30" font-weight="bold">999.9</text>
        `;
      } else {
        body += `
          <rect x="-85" y="-135" width="170" height="270" rx="18" fill="${mGrad}" stroke="${mRim}" stroke-width="3.5"/>
          <rect x="-65" y="-115" width="130" height="230" rx="10" fill="none" stroke="${m.dark}" stroke-width="2" opacity="0.6"/>
          <text x="0" y="-25" text-anchor="middle" fill="${m.dark}" font-family="Georgia,serif" font-size="24" font-weight="bold">ÁUREA</text>
          <text x="0" y="18" text-anchor="middle" fill="${m.dark}" font-family="Georgia,serif" font-size="30" font-weight="bold">999.9</text>
          <text x="0" y="54" text-anchor="middle" fill="${m.dark}" font-family="sans-serif" font-size="14" letter-spacing="3">FINE GOLD</text>
        `;
      }
      body += `</g>`;
    } else if (artType === "care_box") {
      body += `
        <g transform="translate(400,305) rotate(${tilt * 0.4}) scale(${scale})">
          <rect x="-135" y="-75" width="270" height="165" rx="14" fill="#1C2029" stroke="${mGrad}" stroke-width="3"/>
          <rect x="-135" y="-75" width="270" height="44" rx="12" fill="#252B36" stroke="${mGrad}" stroke-width="2"/>
          <rect x="-18" y="-36" width="36" height="18" rx="4" fill="${mGrad}"/>
        </g>
      `;
    } else {
      [-78, 78].forEach((ox) => {
        body += `
          <g transform="translate(${400 + ox},300) rotate(${tilt}) scale(${scale})">
            <rect x="-46" y="-46" width="92" height="92" rx="18" fill="${mGrad}" stroke="${mRim}" stroke-width="3"/>
            ${addGem(0, 0, 26, "princess", gemKey === "diamond" ? "onyx" : gemKey)}
          </g>
        `;
      });
    }

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600">
      <defs>
        <radialGradient id="studioBg" cx="${spotX}%" cy="${spotY}%" r="78%">
          <stop offset="0%" stop-color="${bg.a}"/>
          <stop offset="100%" stop-color="${bg.b}"/>
        </radialGradient>
        <radialGradient id="spotAccent" cx="${spotX}%" cy="${spotY}%" r="48%">
          <stop offset="0%" stop-color="${bg.accent}"/>
          <stop offset="100%" stop-color="rgba(0,0,0,0)"/>
        </radialGradient>
        <linearGradient id="metalMain" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${m.hi}"/>
          <stop offset="28%" stop-color="${m.mid}"/>
          <stop offset="62%" stop-color="${m.base}"/>
          <stop offset="85%" stop-color="${m.dark}"/>
          <stop offset="100%" stop-color="${m.rim}"/>
        </linearGradient>
        <linearGradient id="metalAlt" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="${mAlt.hi}"/>
          <stop offset="50%" stop-color="${mAlt.base}"/>
          <stop offset="100%" stop-color="${mAlt.rim}"/>
        </linearGradient>
        <filter id="softGlow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="12"/>
        </filter>
        <filter id="dropShadow" x="-25%" y="-25%" width="150%" height="150%">
          <feDropShadow dx="0" dy="18" stdDeviation="14" flood-color="#000000" flood-opacity="0.65"/>
        </filter>
        ${extraDefs}
      </defs>
      <rect width="800" height="600" fill="url(#studioBg)"/>
      <rect width="800" height="600" fill="url(#spotAccent)"/>
      <ellipse cx="400" cy="495" rx="220" ry="26" fill="rgba(0,0,0,0.48)" filter="url(#softGlow)"/>
      <g filter="url(#dropShadow)">
        ${body}
      </g>
    </svg>`;

    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  }

  function getProductImage(product) {
    if (!product || !product.id) return "";
    if (!cache.has(product.id)) {
      cache.set(product.id, renderProductSVG(product));
    }
    return cache.get(product.id);
  }

  return { getProductImage };
})();
