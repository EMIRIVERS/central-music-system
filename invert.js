import { Jimp } from "jimp";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
    try {
        const image = await Jimp.read(path.join(__dirname, "public", "logo.png"));
        image.invert();
        await image.write(path.join(__dirname, "public", "logo-inverted.png"));
        console.log("Image inverted successfully!");
    } catch (e) {
        console.error(e);
    }
}
main();
