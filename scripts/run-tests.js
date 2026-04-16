const Mocha = require("mocha");
const path = require("path");
const fs = require("fs");

process.env.NODE_ENV = "test";

const mocha = new Mocha({ timeout: 5000 });
const rootDir = path.join(__dirname, "..", "test");

function addTestFiles(dir) {
  fs.readdirSync(dir, { withFileTypes: true }).forEach((entry) => {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      addTestFiles(fullPath);
      return;
    }

    if (entry.isFile() && entry.name.endsWith(".js")) {
      mocha.addFile(fullPath);
    }
  });
}

addTestFiles(rootDir);

mocha.run((failures) => {
  process.exitCode = failures ? 1 : 0;
  console.log(`Testes finalizados. Falhas: ${failures}`);
});
