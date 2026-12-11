function shadow(ctx, rx, ry) {
  ctx.fillStyle = "rgba(0,0,0,0.22)";
  ctx.beginPath();
  ctx.ellipse(0, 8, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function person(ctx, options) {
  const bob = Math.sin((options.time || 0) * 3 + (options.x || 0)) * (options.bob || 0);
  const scale = options.scale || 1;
  const skin = options.skin || "#f0c9a8";
  const robe = options.robe || "#e2b83a";
  ctx.save();
  ctx.translate(options.x, options.y + bob);
  ctx.scale((options.facing || 1) * scale, scale);
  shadow(ctx, 16, 5.5);

  if (options.glow) {
    ctx.fillStyle = robe;
    ctx.globalAlpha = options.glow * 0.55;
    ctx.beginPath();
    ctx.arc(0, -24, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  if (options.wings) {
    const flap = Math.sin((options.time || 0) * 8 + (options.x || 0)) * 4;
    ctx.fillStyle = options.wing || "rgba(255, 244, 210, 0.92)";
    ctx.beginPath();
    ctx.ellipse(-20, -20 + flap, 16, 7, -0.7, 0, Math.PI * 2);
    ctx.ellipse(-30, -12 + flap * 0.6, 9, 4, -0.2, 0, Math.PI * 2);
    ctx.ellipse(20, -20 - flap, 16, 7, 0.7, 0, Math.PI * 2);
    ctx.ellipse(30, -12 - flap * 0.6, 9, 4, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.7)";
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  if (options.cape) {
    ctx.fillStyle = options.cape;
    ctx.beginPath();
    ctx.moveTo(-6, -20);
    ctx.quadraticCurveTo(-20, -4, -16, 12);
    ctx.lineTo(16, 12);
    ctx.quadraticCurveTo(20, -4, 6, -20);
    ctx.fill();
  }

  ctx.fillStyle = skin;
  if (options.carry) {
    ctx.fillRect(-2, -26, 26, 5);
    ctx.beginPath();
    ctx.arc(24, -23, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillRect(-17, -18, 5, 14);
    ctx.fillRect(12, -18, 5, 14);
    ctx.beginPath();
    ctx.arc(-14, -4, 3, 0, Math.PI * 2);
    ctx.arc(14, -4, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = robe;
  ctx.beginPath();
  ctx.moveTo(0, -26);
  ctx.lineTo(15, -6);
  ctx.lineTo(10, 12);
  ctx.lineTo(-10, 12);
  ctx.lineTo(-15, -6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(0,0,0,0.16)";
  ctx.beginPath();
  ctx.moveTo(2, -24);
  ctx.lineTo(15, -6);
  ctx.lineTo(10, 12);
  ctx.lineTo(2, 12);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.28)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, -20);
  ctx.lineTo(0, 8);
  ctx.stroke();

  if (options.trim) {
    ctx.fillStyle = options.trim;
    ctx.fillRect(-10, 4, 20, 4);
    ctx.fillRect(-2, -18, 4, 16);
  }

  if (options.sun) {
    ctx.fillStyle = "#fff6c8";
    ctx.strokeStyle = "#e08a1e";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, -8, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    for (let i = 0; i < 8; i += 1) {
      const angle = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * 6, -8 + Math.sin(angle) * 6);
      ctx.lineTo(Math.cos(angle) * 10, -8 + Math.sin(angle) * 10);
      ctx.stroke();
    }
  }

  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(0, -34, 10, 0, Math.PI * 2);
  ctx.fill();

  if (options.ears) {
    ctx.beginPath();
    ctx.moveTo(-8, -36);
    ctx.lineTo(-22, -50);
    ctx.lineTo(-7, -28);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(8, -36);
    ctx.lineTo(22, -50);
    ctx.lineTo(7, -28);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#e7a0b4";
    ctx.beginPath();
    ctx.ellipse(-12, -36, 2, 3, -0.6, 0, Math.PI * 2);
    ctx.ellipse(12, -36, 2, 3, 0.6, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = options.hair || "#3a2a22";
  if (options.hairStyle === "long") {
    ctx.fillRect(-11, -42, 22, 8);
    ctx.fillRect(-13, -36, 5, 22);
    ctx.fillRect(8, -36, 5, 22);
    ctx.beginPath();
    ctx.arc(-11, -16, 4, 0, Math.PI * 2);
    ctx.arc(11, -16, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (options.hairStyle === "point") {
    ctx.beginPath();
    ctx.moveTo(-9, -36);
    ctx.lineTo(0, -52);
    ctx.lineTo(9, -36);
    ctx.quadraticCurveTo(0, -30, -9, -36);
    ctx.fill();
  } else if (options.hairStyle === "wild") {
    ctx.beginPath();
    ctx.arc(-6, -42, 6, 0, Math.PI * 2);
    ctx.arc(6, -43, 6, 0, Math.PI * 2);
    ctx.arc(0, -38, 7, 0, Math.PI * 2);
    ctx.arc(-10, -36, 4, 0, Math.PI * 2);
    ctx.arc(10, -36, 4, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(0, -40, 8, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(-8, -40, 16, 6);
  }

  ctx.fillStyle = "#fff";
  ctx.fillRect(-6, -36, 4, 3);
  ctx.fillRect(2, -36, 4, 3);
  ctx.fillStyle = "#2a2118";
  ctx.fillRect(-5, -35, 2, 2);
  ctx.fillRect(3, -35, 2, 2);
  ctx.fillStyle = "rgba(226, 140, 150, 0.7)";
  ctx.fillRect(-8, -31, 3, 2);
  ctx.fillRect(5, -31, 3, 2);

  if (options.grin) {
    ctx.fillStyle = "#fff8ee";
    ctx.beginPath();
    ctx.ellipse(0, -28, 4, 2.2, 0, 0, Math.PI);
    ctx.fill();
  } else {
    ctx.strokeStyle = "#a56a55";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-3, -28);
    ctx.quadraticCurveTo(0, -26, 3, -28);
    ctx.stroke();
  }

  if (options.crown) {
    ctx.fillStyle = "#f2d48a";
    ctx.beginPath();
    ctx.moveTo(-8, -42);
    ctx.lineTo(-6, -52);
    ctx.lineTo(-2, -44);
    ctx.lineTo(0, -54);
    ctx.lineTo(2, -44);
    ctx.lineTo(6, -52);
    ctx.lineTo(8, -42);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#c4475a";
    ctx.beginPath();
    ctx.arc(0, -48, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }

  if (options.leaf) {
    ctx.fillStyle = "#3e8f45";
    ctx.beginPath();
    ctx.ellipse(0, -46, 9, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#245c34";
    ctx.beginPath();
    ctx.moveTo(-7, -46);
    ctx.lineTo(7, -46);
    ctx.stroke();
  }

  if (options.staff) {
    ctx.fillStyle = "#6b4423";
    ctx.fillRect(18, -40, 3, 48);
    if (options.staff === "ice") {
      ctx.fillStyle = "#e7f6ff";
      ctx.beginPath();
      ctx.moveTo(19, -56);
      ctx.lineTo(28, -42);
      ctx.lineTo(19, -32);
      ctx.lineTo(10, -42);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.fillRect(18, -46, 2, 6);
    } else if (options.staff === "wood") {
      ctx.fillStyle = "#2f8a4e";
      ctx.beginPath();
      ctx.ellipse(16, -42, 8, 3, -0.6, 0, Math.PI * 2);
      ctx.ellipse(22, -40, 7, 3, 0.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (options.staff === "sun") {
      ctx.fillStyle = "#ffe08a";
      ctx.beginPath();
      ctx.arc(19, -44, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (options.satchel) {
    ctx.fillStyle = "#6b4423";
    ctx.fillRect(6, -4, 9, 8);
    ctx.fillStyle = "#c4a574";
    ctx.fillRect(9, -2, 3, 3);
    ctx.strokeStyle = "#4e3018";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(6, -4);
    ctx.lineTo(10, -10);
    ctx.lineTo(15, -4);
    ctx.stroke();
  }

  ctx.restore();
}

function mermaid(ctx, options) {
  const bob = Math.sin((options.time || 0) * 2 + options.x) * (options.bob == null ? 2 : options.bob);
  const scale = options.scale || 1;
  ctx.save();
  ctx.translate(options.x, options.y + bob);
  ctx.scale((options.facing || 1) * scale, scale);
  shadow(ctx, 22, 7);
  ctx.fillStyle = options.tail || "#2f8fb8";
  ctx.beginPath();
  ctx.moveTo(-4, -8);
  ctx.quadraticCurveTo(20, -16, 34, -4);
  ctx.quadraticCurveTo(22, 8, -2, 6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.45)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(6, -6);
  ctx.quadraticCurveTo(16, -2, 26, -4);
  ctx.moveTo(4, 0);
  ctx.quadraticCurveTo(16, 4, 28, 0);
  ctx.stroke();
  ctx.fillStyle = "#9ee0f2";
  ctx.beginPath();
  ctx.moveTo(32, -8);
  ctx.lineTo(50, -18);
  ctx.lineTo(46, -2);
  ctx.lineTo(50, 10);
  ctx.lineTo(32, 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = options.top || "#f2d48a";
  ctx.beginPath();
  ctx.ellipse(-2, -16, 9, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = options.skin || "#f0c2a0";
  ctx.fillRect(-16, -22, 5, 10);
  ctx.beginPath();
  ctx.arc(-6, -32, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = options.hair || "#c4477a";
  ctx.beginPath();
  ctx.arc(-10, -38, 8, 0, Math.PI * 2);
  ctx.arc(-2, -36, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-16, -34, 5, 18);
  ctx.beginPath();
  ctx.arc(-14, -16, 4, 0, Math.PI * 2);
  ctx.fill();
  if (options.crown !== false) {
    ctx.fillStyle = "#f2d48a";
    ctx.beginPath();
    ctx.moveTo(-12, -40);
    ctx.lineTo(-8, -48);
    ctx.lineTo(-4, -40);
    ctx.lineTo(0, -50);
    ctx.lineTo(4, -40);
    ctx.fill();
  }
  ctx.fillStyle = "#fff";
  ctx.fillRect(-10, -34, 3, 2);
  ctx.fillRect(-5, -34, 3, 2);
  ctx.fillStyle = "#2a2118";
  ctx.fillRect(-9, -33, 2, 2);
  ctx.fillRect(-4, -33, 2, 2);
  ctx.restore();
}

function frog(ctx, x, y, time) {
  const bob = Math.sin(time * 4 + x) * 1.5;
  ctx.save();
  ctx.translate(x, y + bob);
  shadow(ctx, 16, 5);
  ctx.fillStyle = "#4f8a38";
  ctx.beginPath();
  ctx.ellipse(-12, 2, 7, 4, -0.5, 0, Math.PI * 2);
  ctx.ellipse(12, 2, 7, 4, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#6ea84a";
  ctx.beginPath();
  ctx.ellipse(0, 0, 16, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#d7e7a4";
  ctx.beginPath();
  ctx.ellipse(0, 2, 8, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#3e6b32";
  ctx.beginPath();
  ctx.arc(-6, -2, 2, 0, Math.PI * 2);
  ctx.arc(5, 1, 1.6, 0, Math.PI * 2);
  ctx.arc(2, -4, 1.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#6ea84a";
  ctx.beginPath();
  ctx.arc(-8, -8, 6, 0, Math.PI * 2);
  ctx.arc(8, -8, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.arc(-8, -10, 3, 0, Math.PI * 2);
  ctx.arc(8, -10, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#214833";
  ctx.beginPath();
  ctx.arc(-8, -10, 1.5, 0, Math.PI * 2);
  ctx.arc(8, -10, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f2d48a";
  ctx.beginPath();
  ctx.moveTo(-7, -14);
  ctx.lineTo(-5, -22);
  ctx.lineTo(-1, -15);
  ctx.lineTo(0, -24);
  ctx.lineTo(1, -15);
  ctx.lineTo(5, -22);
  ctx.lineTo(7, -14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#c4475a";
  ctx.beginPath();
  ctx.arc(0, -18, 1.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function fox(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  shadow(ctx, 20, 6);
  ctx.fillStyle = "#e07a32";
  ctx.beginPath();
  ctx.moveTo(-16, 2);
  ctx.quadraticCurveTo(-34, -18, -30, 2);
  ctx.quadraticCurveTo(-26, 8, -14, 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#fff6e8";
  ctx.beginPath();
  ctx.moveTo(-28, -2);
  ctx.lineTo(-32, 2);
  ctx.lineTo(-24, 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#e07a32";
  ctx.beginPath();
  ctx.ellipse(-2, 2, 16, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fff6e8";
  ctx.beginPath();
  ctx.ellipse(-2, 5, 8, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e07a32";
  ctx.beginPath();
  ctx.ellipse(14, -4, 8, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(8, -8);
  ctx.lineTo(12, -20);
  ctx.lineTo(16, -8);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(16, -6);
  ctx.lineTo(22, -18);
  ctx.lineTo(20, -4);
  ctx.fill();
  ctx.fillStyle = "#2a2118";
  ctx.beginPath();
  ctx.moveTo(10, -10);
  ctx.lineTo(12, -16);
  ctx.lineTo(14, -9);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(17, -8);
  ctx.lineTo(20, -14);
  ctx.lineTo(20, -6);
  ctx.fill();
  ctx.fillStyle = "#fff6e8";
  ctx.beginPath();
  ctx.ellipse(18, -2, 4, 2.5, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#2a2118";
  ctx.beginPath();
  ctx.arc(20, -2, 1.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#2a2118";
  ctx.fillRect(12, -6, 2, 2);
  ctx.restore();
}

function dragon(ctx, x, y, time) {
  const flap = Math.sin((time || 0) * 5 + x) * 6;
  ctx.save();
  ctx.translate(x, y);
  shadow(ctx, 22, 7);
  ctx.fillStyle = "#f0a070";
  ctx.beginPath();
  ctx.moveTo(-8, -6);
  ctx.quadraticCurveTo(-28, -22 + flap, -36, -8 + flap);
  ctx.quadraticCurveTo(-22, -4, -8, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(6, -6);
  ctx.quadraticCurveTo(24, -24 - flap, 34, -6 - flap);
  ctx.quadraticCurveTo(18, -2, 6, 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.45)";
  ctx.beginPath();
  ctx.moveTo(-10, -8);
  ctx.quadraticCurveTo(-24, -16 + flap, -32, -8);
  ctx.moveTo(8, -8);
  ctx.quadraticCurveTo(22, -16 - flap, 30, -8);
  ctx.stroke();
  ctx.fillStyle = "#d4654a";
  ctx.beginPath();
  ctx.ellipse(-2, 2, 18, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f2b07a";
  ctx.beginPath();
  ctx.ellipse(-2, 5, 9, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f2d48a";
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-10 + i * 7, -4);
    ctx.lineTo(-7 + i * 7, -12);
    ctx.lineTo(-4 + i * 7, -4);
    ctx.fill();
  }
  ctx.fillStyle = "#d4654a";
  ctx.beginPath();
  ctx.moveTo(-18, 4);
  ctx.quadraticCurveTo(-32, 14, -22, 10);
  ctx.quadraticCurveTo(-16, 8, -14, 4);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(16, -2, 9, 8, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(22, -2);
  ctx.lineTo(32, 0);
  ctx.lineTo(22, 4);
  ctx.fill();
  ctx.fillStyle = "#f2d48a";
  ctx.beginPath();
  ctx.moveTo(12, -8);
  ctx.lineTo(16, -18);
  ctx.lineTo(18, -6);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(18, -6);
  ctx.lineTo(24, -16);
  ctx.lineTo(22, -4);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.fillRect(18, -4, 3, 3);
  ctx.fillStyle = "#2a2118";
  ctx.fillRect(19, -3, 2, 2);
  ctx.restore();
}

function creature(ctx, x, y, time, color) {
  const bob = Math.sin((time || 0) * 3 + x) * 3;
  ctx.save();
  ctx.translate(x, y + bob);
  shadow(ctx, 12, 4);
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.35;
  ctx.beginPath();
  ctx.arc(0, -10, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.beginPath();
  ctx.arc(0, -10, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  ctx.beginPath();
  ctx.ellipse(-3, -14, 6, 4, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(-8, -2, 4, 0, Math.PI * 2);
  ctx.arc(8, -2, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.arc(-4, -12, 2.2, 0, Math.PI * 2);
  ctx.arc(4, -12, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#2a2118";
  ctx.beginPath();
  ctx.arc(-4, -12, 1, 0, Math.PI * 2);
  ctx.arc(4, -12, 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#2a2118";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0, -8, 3, 0.2, Math.PI - 0.2);
  ctx.stroke();
  const spark = 0.4 + Math.sin((time || 0) * 5 + x) * 0.4;
  ctx.fillStyle = "rgba(255,255,255," + spark + ")";
  ctx.fillRect(-12, -20, 3, 3);
  ctx.fillRect(10, -6, 2, 2);
  ctx.fillRect(-2, -24, 2, 2);
  ctx.restore();
}

globalThis.Sprites = {
  person,
  mermaid,
  frog,
  fox,
  dragon,
  creature,
};
