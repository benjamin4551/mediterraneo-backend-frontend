const fs = require('fs');
const path = require('path');
// Silence console.log/debug for helper scripts
try { require('../utils/silentConsole'); } catch (e) {}

// Crear directorio de imágenes si no existe
const imagesDir = path.join(__dirname, '../uploads/products');
if (!fs.existsSync(imagesDir)) {
  fs.mkdirSync(imagesDir, { recursive: true });
}

// Definir imágenes SVG por producto
const products = [
  {
    name: 'Pizza Margherita',
    filename: 'pizza-margherita.svg',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
      <defs>
        <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#FF6B6B;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#FF4444;stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="200" height="200" fill="url(#grad1)"/>
      <circle cx="100" cy="100" r="70" fill="#FFA500"/>
      <circle cx="85" cy="85" r="8" fill="#FFFFFF"/>
      <circle cx="115" cy="95" r="8" fill="#FFFFFF"/>
      <circle cx="100" cy="115" r="8" fill="#FFFFFF"/>
      <text x="100" y="180" font-size="16" fill="white" text-anchor="middle" font-weight="bold">Pizza</text>
    </svg>`
  },
  {
    name: 'Pasta a la Carbonara',
    filename: 'pasta-carbonara.svg',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
      <defs>
        <linearGradient id="grad2" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#FFD700;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#FFA500;stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="200" height="200" fill="url(#grad2)"/>
      <ellipse cx="100" cy="100" rx="60" ry="50" fill="#FFC700"/>
      <path d="M 60 100 Q 80 90 100 100 T 140 100" stroke="#FF8C00" stroke-width="3" fill="none"/>
      <path d="M 50 110 Q 100 95 150 110" stroke="#FF8C00" stroke-width="3" fill="none"/>
      <text x="100" y="180" font-size="16" fill="white" text-anchor="middle" font-weight="bold">Pasta</text>
    </svg>`
  },
  {
    name: 'Ensalada Griega',
    filename: 'ensalada-griega.svg',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
      <defs>
        <linearGradient id="grad3" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#90EE90;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#228B22;stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="200" height="200" fill="url(#grad3)"/>
      <circle cx="100" cy="100" r="65" fill="#98FF98"/>
      <circle cx="80" cy="85" r="8" fill="#FF6347"/>
      <circle cx="120" cy="85" r="8" fill="#FF6347"/>
      <circle cx="70" cy="110" r="6" fill="#FFD700"/>
      <circle cx="130" cy="110" r="6" fill="#FFD700"/>
      <text x="100" y="180" font-size="16" fill="white" text-anchor="middle" font-weight="bold">Ensalada</text>
    </svg>`
  },
  {
    name: 'Hummus con Pan Pita',
    filename: 'hummus.svg',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
      <defs>
        <linearGradient id="grad4" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#D2B48C;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#8B7355;stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="200" height="200" fill="url(#grad4)"/>
      <circle cx="100" cy="90" r="50" fill="#C7956B"/>
      <ellipse cx="100" cy="100" rx="45" ry="8" fill="#B8860B" opacity="0.5"/>
      <circle cx="85" cy="75" r="6" fill="#228B22"/>
      <circle cx="115" cy="75" r="6" fill="#228B22"/>
      <text x="100" y="180" font-size="16" fill="white" text-anchor="middle" font-weight="bold">Hummus</text>
    </svg>`
  },
  {
    name: 'Moussaka',
    filename: 'moussaka.svg',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
      <defs>
        <linearGradient id="grad5" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#8B4513;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#654321;stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="200" height="200" fill="url(#grad5)"/>
      <rect x="50" y="60" width="100" height="80" fill="#A0522D" stroke="#654321" stroke-width="2"/>
      <line x1="50" y1="75" x2="150" y2="75" stroke="#8B4513" stroke-width="1"/>
      <line x1="50" y1="90" x2="150" y2="90" stroke="#8B4513" stroke-width="1"/>
      <line x1="50" y1="105" x2="150" y2="105" stroke="#8B4513" stroke-width="1"/>
      <text x="100" y="180" font-size="16" fill="white" text-anchor="middle" font-weight="bold">Moussaka</text>
    </svg>`
  },
  {
    name: 'Falafel',
    filename: 'falafel.svg',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
      <defs>
        <linearGradient id="grad6" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#DAA520;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#B8860B;stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="200" height="200" fill="url(#grad6)"/>
      <circle cx="100" cy="80" r="30" fill="#D2B48C"/>
      <circle cx="100" cy="130" r="30" fill="#D2B48C"/>
      <circle cx="70" cy="110" r="20" fill="#D2B48C"/>
      <circle cx="130" cy="110" r="20" fill="#D2B48C"/>
      <text x="100" y="180" font-size="16" fill="white" text-anchor="middle" font-weight="bold">Falafel</text>
    </svg>`
  },
  {
    name: 'Bruschettas',
    filename: 'bruschettas.svg',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
      <defs>
        <linearGradient id="grad7" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#D2691E;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#8B4513;stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="200" height="200" fill="url(#grad7)"/>
      <rect x="40" y="50" width="50" height="60" fill="#CD853F" transform="rotate(-20 65 80)"/>
      <rect x="110" y="50" width="50" height="60" fill="#CD853F" transform="rotate(20 135 80)"/>
      <circle cx="100" cy="120" r="25" fill="#FF6347"/>
      <text x="100" y="180" font-size="16" fill="white" text-anchor="middle" font-weight="bold">Bruschettas</text>
    </svg>`
  },
  {
    name: 'Camarones al Ajillo',
    filename: 'camarones.svg',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
      <defs>
        <linearGradient id="grad8" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#FF69B4;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#FF1493;stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="200" height="200" fill="url(#grad8)"/>
      <ellipse cx="100" cy="100" rx="40" ry="35" fill="#FFB6C1"/>
      <circle cx="90" cy="75" r="8" fill="#000"/>
      <circle cx="110" cy="75" r="8" fill="#000"/>
      <path d="M 60 120 Q 50 130 40 135" stroke="#FFA500" stroke-width="3" fill="none"/>
      <path d="M 140 120 Q 150 130 160 135" stroke="#FFA500" stroke-width="3" fill="none"/>
      <text x="100" y="180" font-size="16" fill="white" text-anchor="middle" font-weight="bold">Camarones</text>
    </svg>`
  },
  {
    name: 'Tiramisu',
    filename: 'tiramisu.svg',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
      <defs>
        <linearGradient id="grad9" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#8B4513;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#654321;stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="200" height="200" fill="url(#grad9)"/>
      <rect x="50" y="70" width="100" height="70" fill="#A0522D" rx="5"/>
      <rect x="50" y="70" width="100" height="20" fill="#D2B48C" rx="5"/>
      <text x="100" y="90" font-size="12" fill="#654321" text-anchor="middle" font-weight="bold">Tiramisu</text>
      <rect x="50" y="95" width="100" height="20" fill="#A0522D"/>
      <rect x="50" y="120" width="100" height="20" fill="#D2B48C"/>
      <text x="100" y="180" font-size="16" fill="white" text-anchor="middle" font-weight="bold">Tiramisu</text>
    </svg>`
  },
  {
    name: 'Baklava',
    filename: 'baklava.svg',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
      <defs>
        <linearGradient id="grad10" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#FFD700;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#FFA500;stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="200" height="200" fill="url(#grad10)"/>
      <polygon points="100,50 140,90 140,130 100,150 60,130 60,90" fill="#DAA520"/>
      <polygon points="100,65 130,95 130,125 100,140 70,125 70,95" fill="#FFD700"/>
      <circle cx="100" cy="100" r="8" fill="#8B4513"/>
      <text x="100" y="180" font-size="16" fill="white" text-anchor="middle" font-weight="bold">Baklava</text>
    </svg>`
  },
  {
    name: 'Vino Tinto Reserva',
    filename: 'vino.svg',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
      <defs>
        <linearGradient id="grad11" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#722F37;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#440000;stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="200" height="200" fill="url(#grad11)"/>
      <rect x="70" y="50" width="60" height="90" fill="#8B0000" rx="5"/>
      <ellipse cx="100" cy="50" rx="30" ry="8" fill="#A52A2A"/>
      <rect x="90" y="40" width="20" height="15" fill="#DAA520"/>
      <rect x="90" y="38" width="20" height="5" fill="#FFD700"/>
      <text x="100" y="180" font-size="16" fill="white" text-anchor="middle" font-weight="bold">Vino</text>
    </svg>`
  },
  {
    name: 'Agua con Limón',
    filename: 'agua-limon.svg',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
      <defs>
        <linearGradient id="grad12" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#87CEEB;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#4169E1;stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="200" height="200" fill="url(#grad12)"/>
      <rect x="75" y="50" width="50" height="80" fill="#E0FFFF" rx="3" stroke="#87CEEB" stroke-width="2"/>
      <ellipse cx="100" cy="50" rx="25" ry="8" fill="#87CEEB"/>
      <circle cx="110" cy="70" r="12" fill="#FFD700"/>
      <path d="M 110 70 L 140 50" stroke="#FFA500" stroke-width="2"/>
      <text x="100" y="180" font-size="16" fill="white" text-anchor="middle" font-weight="bold">Agua Limón</text>
    </svg>`
  },
  {
    name: 'Souvlaki de Pollo',
    filename: 'souvlaki.svg',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
      <defs>
        <linearGradient id="grad13" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#CD853F;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#8B4513;stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="200" height="200" fill="url(#grad13)"/>
      <line x1="100" y1="40" x2="100" y2="150" stroke="#8B4513" stroke-width="3"/>
      <circle cx="95" cy="60" r="12" fill="#D2691E"/>
      <circle cx="105" cy="80" r="12" fill="#D2691E"/>
      <circle cx="95" cy="100" r="12" fill="#D2691E"/>
      <circle cx="105" cy="120" r="12" fill="#D2691E"/>
      <text x="100" y="180" font-size="16" fill="white" text-anchor="middle" font-weight="bold">Souvlaki</text>
    </svg>`
  },
  {
    name: 'Pan de Ajo',
    filename: 'pan-ajo.svg',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
      <defs>
        <linearGradient id="grad14" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#D2B48C;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#8B7355;stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="200" height="200" fill="url(#grad14)"/>
      <rect x="50" y="60" width="100" height="70" fill="#DEB887" rx="5"/>
      <circle cx="70" cy="75" r="6" fill="#FFD700"/>
      <circle cx="100" cy="75" r="6" fill="#FFD700"/>
      <circle cx="130" cy="75" r="6" fill="#FFD700"/>
      <circle cx="70" cy="105" r="6" fill="#FFD700"/>
      <circle cx="130" cy="105" r="6" fill="#FFD700"/>
      <text x="100" y="180" font-size="16" fill="white" text-anchor="middle" font-weight="bold">Pan Ajo</text>
    </svg>`
  },
  {
    name: 'Tabla de Quesos y Embutidos',
    filename: 'tabla-quesos.svg',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
      <defs>
        <linearGradient id="grad15" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#FFD700;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#DAA520;stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="200" height="200" fill="url(#grad15)"/>
      <rect x="60" y="70" width="35" height="50" fill="#FFA500"/>
      <rect x="105" y="70" width="35" height="50" fill="#CD853F"/>
      <circle cx="65" cy="100" r="4" fill="#FFFFFF"/>
      <circle cx="85" cy="95" r="4" fill="#FFFFFF"/>
      <circle cx="110" cy="85" r="4" fill="#FFFFFF"/>
      <text x="100" y="180" font-size="16" fill="white" text-anchor="middle" font-weight="bold">Quesos</text>
    </svg>`
  },
  {
    name: 'Patatas a lo Pobre',
    filename: 'patatas.svg',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
      <defs>
        <linearGradient id="grad16" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#DAA520;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#B8860B;stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="200" height="200" fill="url(#grad16)"/>
      <rect x="70" y="60" width="20" height="30" fill="#CD853F"/>
      <rect x="100" y="70" width="20" height="30" fill="#DAA520"/>
      <rect x="80" y="90" width="25" height="25" fill="#CD853F"/>
      <ellipse cx="105" cy="115" rx="15" ry="8" fill="#FFD700"/>
      <text x="100" y="180" font-size="16" fill="white" text-anchor="middle" font-weight="bold">Patatas</text>
    </svg>`
  }
];

// Generar imágenes
console.log('🎨 Generando imágenes SVG...\n');
products.forEach(product => {
  const filepath = path.join(imagesDir, product.filename);
  fs.writeFileSync(filepath, product.svg);
  console.log(`✅ ${product.filename}`);
});

console.log(`\n✨ ${products.length} imágenes generadas exitosamente en ${imagesDir}`);
console.log('\n📝 Actualizar las URLs en seedProducts.js para usar:');
console.log('   /uploads/products/[filename].svg');
