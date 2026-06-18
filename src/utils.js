const sampleScenes = [
  {
    title: 'Above the Clouds',
    subtitle: 'Swiss Alps, Starlit ridge',
    palette: ['#f7b9d7', '#8465ff', '#254ea5', '#0b1736'],
    accent: '#fddf8a',
  },
  {
    title: 'Neon Harbor',
    subtitle: 'City lights, midnight rain',
    palette: ['#4ddcff', '#676bff', '#f05ad6', '#071120'],
    accent: '#6fffe9',
  },
  {
    title: 'Aurora Field',
    subtitle: 'Northern sky, quiet camp',
    palette: ['#66ffb6', '#66a6ff', '#7f54ff', '#071426'],
    accent: '#c9ff6d',
  },
  {
    title: 'Coral Drift',
    subtitle: 'Blue reef, slow current',
    palette: ['#31e7ff', '#2370ff', '#874dff', '#03182b'],
    accent: '#ffbf69',
  },
  {
    title: 'Forest Signal',
    subtitle: 'Waterfall, moss and mist',
    palette: ['#b8ffda', '#2ebf91', '#4256d6', '#061418'],
    accent: '#f7f486',
  },
  {
    title: 'Solar Palms',
    subtitle: 'Warm horizon, violet tide',
    palette: ['#ffb86c', '#ff5da8', '#6b5cff', '#120622'],
    accent: '#8cf6ff',
  },
];

function drawStars(ctx, width, height, count, accent) {
  for (let i = 0; i < count; i += 1) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    const r = Math.random() * 1.45 + 0.3;
    ctx.globalAlpha = Math.random() * 0.55 + 0.2;
    ctx.fillStyle = Math.random() > 0.82 ? accent : '#ffffff';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawMountainScene(ctx, width, height, scene) {
  const [a, b, c, d] = scene.palette;
  const sky = ctx.createLinearGradient(0, 0, width, height);
  sky.addColorStop(0, a);
  sky.addColorStop(0.34, b);
  sky.addColorStop(0.62, c);
  sky.addColorStop(1, d);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);
  drawStars(ctx, width, height * 0.55, 90, scene.accent);

  ctx.globalAlpha = 0.7;
  ctx.fillStyle = '#fff8d7';
  ctx.beginPath();
  ctx.arc(width * 0.68, height * 0.28, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  for (let layer = 0; layer < 4; layer += 1) {
    const base = height * (0.55 + layer * 0.1);
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let x = -80; x <= width + 80; x += 120) {
      const peak = base - Math.sin((x + layer * 90) * 0.02) * 44 - 90 + layer * 28;
      ctx.lineTo(x + 60, peak);
      ctx.lineTo(x + 130, base + 30);
    }
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fillStyle = `rgba(${16 + layer * 18}, ${23 + layer * 17}, ${60 + layer * 24}, ${0.86 - layer * 0.12})`;
    ctx.fill();
  }

  ctx.strokeStyle = 'rgba(255,255,255,0.68)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(width * 0.38, height);
  ctx.bezierCurveTo(width * 0.5, height * 0.76, width * 0.57, height * 0.66, width * 0.63, height * 0.46);
  ctx.stroke();
}

function drawCityScene(ctx, width, height, scene) {
  const [a, b, c, d] = scene.palette;
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, d);
  sky.addColorStop(0.42, c);
  sky.addColorStop(1, '#020711');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);
  drawStars(ctx, width, height * 0.6, 120, a);

  for (let i = 0; i < 24; i += 1) {
    const x = i * 48 + Math.random() * 12;
    const h = 70 + Math.random() * 210;
    ctx.fillStyle = i % 2 ? 'rgba(6,18,46,0.92)' : 'rgba(12,26,68,0.92)';
    ctx.fillRect(x, height * 0.64 - h, 34 + Math.random() * 24, h);
    ctx.fillStyle = i % 3 ? a : scene.accent;
    for (let w = 0; w < 3; w += 1) {
      for (let y = height * 0.64 - h + 16; y < height * 0.62; y += 22) {
        ctx.globalAlpha = Math.random() * 0.5 + 0.25;
        ctx.fillRect(x + 8 + w * 12, y, 5, 8);
      }
    }
  }
  ctx.globalAlpha = 1;
  const water = ctx.createLinearGradient(0, height * 0.62, 0, height);
  water.addColorStop(0, 'rgba(18,42,90,0.88)');
  water.addColorStop(1, 'rgba(2,5,18,0.98)');
  ctx.fillStyle = water;
  ctx.fillRect(0, height * 0.64, width, height * 0.36);
  ctx.strokeStyle = 'rgba(102,255,233,0.42)';
  for (let i = 0; i < 18; i += 1) {
    ctx.beginPath();
    ctx.moveTo(Math.random() * width, height * (0.68 + Math.random() * 0.28));
    ctx.lineTo(Math.random() * width, height * (0.68 + Math.random() * 0.28));
    ctx.stroke();
  }
}

function drawAuroraScene(ctx, width, height, scene) {
  const [a, b, c, d] = scene.palette;
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, d);
  bg.addColorStop(0.45, '#10225a');
  bg.addColorStop(1, '#02050e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);
  drawStars(ctx, width, height, 160, scene.accent);

  for (let band = 0; band < 4; band += 1) {
    ctx.strokeStyle = band % 2 ? b : a;
    ctx.globalAlpha = 0.24 + band * 0.09;
    ctx.lineWidth = 32 - band * 4;
    ctx.beginPath();
    for (let x = -40; x <= width + 40; x += 40) {
      const y = height * (0.25 + band * 0.06) + Math.sin(x * 0.015 + band) * 44;
      if (x === -40) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#050914';
  ctx.fillRect(0, height * 0.72, width, height * 0.28);
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.fillRect(width * 0.42, height * 0.61, 88, 64);
  ctx.fillStyle = '#10192e';
  ctx.beginPath();
  ctx.moveTo(width * 0.38, height * 0.61);
  ctx.lineTo(width * 0.47, height * 0.52);
  ctx.lineTo(width * 0.56, height * 0.61);
  ctx.closePath();
  ctx.fill();
}

function drawOceanScene(ctx, width, height, scene) {
  const [a, b, c, d] = scene.palette;
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, a);
  bg.addColorStop(0.4, b);
  bg.addColorStop(1, d);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  for (let i = 0; i < 70; i += 1) {
    ctx.globalAlpha = 0.2 + Math.random() * 0.28;
    ctx.strokeStyle = i % 2 ? scene.accent : '#ffffff';
    ctx.lineWidth = 1 + Math.random() * 2;
    ctx.beginPath();
    const x = Math.random() * width;
    const y = Math.random() * height;
    ctx.arc(x, y, 8 + Math.random() * 30, 0.1, Math.PI * 1.15);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(4,17,40,0.42)';
  ctx.beginPath();
  ctx.ellipse(width * 0.62, height * 0.5, 110, 54, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.72)';
  ctx.beginPath();
  ctx.arc(width * 0.58, height * 0.45, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.42)';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(width * 0.47, height * 0.52);
  ctx.quadraticCurveTo(width * 0.36, height * 0.5, width * 0.3, height * 0.43);
  ctx.stroke();
}

function drawForestScene(ctx, width, height, scene) {
  const [a, b, c, d] = scene.palette;
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, c);
  bg.addColorStop(0.48, b);
  bg.addColorStop(1, d);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);
  drawStars(ctx, width, height * 0.38, 55, scene.accent);

  for (let i = 0; i < 36; i += 1) {
    const x = i * 38 - 20;
    const treeH = 120 + Math.random() * 170;
    ctx.fillStyle = i % 2 ? 'rgba(4,24,28,0.82)' : 'rgba(8,40,38,0.82)';
    ctx.beginPath();
    ctx.moveTo(x, height * 0.76);
    ctx.lineTo(x + 34, height * 0.76 - treeH);
    ctx.lineTo(x + 70, height * 0.76);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(240,255,250,0.72)';
  ctx.beginPath();
  ctx.moveTo(width * 0.56, height * 0.26);
  ctx.bezierCurveTo(width * 0.48, height * 0.42, width * 0.5, height * 0.6, width * 0.43, height * 0.86);
  ctx.lineTo(width * 0.53, height * 0.86);
  ctx.bezierCurveTo(width * 0.6, height * 0.6, width * 0.58, height * 0.42, width * 0.64, height * 0.26);
  ctx.closePath();
  ctx.fill();
}

function drawPalmScene(ctx, width, height, scene) {
  const [a, b, c, d] = scene.palette;
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, d);
  sky.addColorStop(0.42, c);
  sky.addColorStop(0.72, b);
  sky.addColorStop(1, a);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);
  drawStars(ctx, width, height * 0.5, 80, scene.accent);
  ctx.globalAlpha = 0.7;
  ctx.fillStyle = '#ffd98c';
  ctx.beginPath();
  ctx.arc(width * 0.72, height * 0.54, 76, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#070712';
  ctx.fillRect(0, height * 0.72, width, height * 0.28);
  ctx.strokeStyle = '#090813';
  ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.moveTo(width * 0.28, height * 0.72);
  ctx.lineTo(width * 0.34, height * 0.4);
  ctx.stroke();
  for (let i = 0; i < 7; i += 1) {
    ctx.beginPath();
    ctx.moveTo(width * 0.34, height * 0.42);
    ctx.quadraticCurveTo(width * (0.12 + i * 0.07), height * (0.28 + Math.random() * 0.12), width * (0.1 + i * 0.09), height * 0.48);
    ctx.stroke();
  }
}

const scenePainters = [
  drawMountainScene,
  drawCityScene,
  drawAuroraScene,
  drawOceanScene,
  drawForestScene,
  drawPalmScene,
];

export function createSamplePhotos() {
  return sampleScenes.map((scene, index) => {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 760;
    const ctx = canvas.getContext('2d');
    scenePainters[index](ctx, canvas.width, canvas.height, scene);

    const vignette = ctx.createRadialGradient(600, 360, 100, 600, 360, 700);
    vignette.addColorStop(0, 'rgba(255,255,255,0)');
    vignette.addColorStop(1, 'rgba(0,0,0,0.38)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    return {
      id: `sample-${index}`,
      title: scene.title,
      subtitle: scene.subtitle,
      src: canvas.toDataURL('image/png'),
      source: 'sample',
      width: canvas.width,
      height: canvas.height,
      aspectRatio: Number((canvas.width / canvas.height).toFixed(3)),
    };
  });
}

export function formatFileName(fileName) {
  return fileName.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim() || 'Uploaded memory';
}

export function readImageMeta(src) {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => {
      const width = image.naturalWidth || 1200;
      const height = image.naturalHeight || 760;
      resolve({
        width,
        height,
        aspectRatio: Number((width / height).toFixed(3)),
      });
    };
    image.onerror = () => {
      resolve({
        width: 1200,
        height: 760,
        aspectRatio: 1.579,
      });
    };
    image.src = src;
  });
}

export function seededNumber(seed) {
  let value = 0;
  for (let i = 0; i < seed.length; i += 1) {
    value = Math.imul(31, value) + seed.charCodeAt(i);
    value |= 0;
  }
  return Math.abs(value);
}

export function createPhotoOrbit(photo, index, total) {
  const seed = seededNumber(`${photo.id}-${index}`);
  const orbit = index % 4;
  const angle = ((seed % 360) / 180) * Math.PI + (index / Math.max(total, 1)) * 1.35;
  const radiusX = [28, 37, 45, 34][orbit];
  const radiusY = [22, 29, 35, 40][orbit];
  const centerX = 50;
  const centerY = 50;
  const x = centerX + Math.cos(angle) * radiusX + (((seed >> 4) % 17) - 8);
  const y = centerY + Math.sin(angle * 0.92) * radiusY + (((seed >> 8) % 15) - 7);
  const depth = (seed % 7) / 6;
  const depthZ = -260 + depth * 560;
  const size = 62 + ((seed >> 12) % 54);
  const rotate = ((seed >> 16) % 32) - 16;
  const rotateX = ((seed >> 20) % 18) - 9;
  const rotateY = ((seed >> 24) % 34) - 17;

  return {
    x: Math.max(7, Math.min(91, x)),
    y: Math.max(12, Math.min(74, y)),
    depth,
    depthZ,
    size,
    rotate,
    rotateX,
    rotateY,
    delay: -((seed % 120) / 30),
  };
}
