// Ishga tushirish (loyiha papkasida): node add-snow.cjs
// Futerning ustiga qor qo'shadi.
const fs = require("fs");

const FILE = "src/components/Footer.jsx";
let code = fs.readFileSync(FILE, "utf8");

if (code.includes("<SnowCap")) {
    console.log("Footer.jsx da qor allaqachon bor");
    process.exit(0);
}

const after = /^import\s+NavbarLogoGlitch\s+from\s+["'][^"']+["'];?/m;
const open = /<footer\b/;
const close = /<\/footer>/;

if (!after.test(code) || !open.test(code) || !close.test(code)) {
    console.error(`${FILE}: kerakli joy topilmadi, fayl o'zgartirilmadi`);
    process.exit(1);
}

code = code
    .replace(after, (line) => `${line}\n\nimport SnowCap from "../features/newYear/components/SnowCap";`)
    // footer "overflow-hidden", shuning uchun qor uning tashqarisida turadi
    .replace(open, () => '<div className="relative">\n      <SnowCap inset={0} />\n\n    <footer')
    .replace(close, () => "</footer>\n    </div>");

fs.writeFileSync(FILE, code);
console.log("Tayyor: Footer.jsx");