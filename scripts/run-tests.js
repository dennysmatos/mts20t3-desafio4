const Mocha = require("mocha");
const path = require("path");

const mocha = new Mocha({ timeout: 5000 });
const testDir = path.join(__dirname, "..", "test");
const fs = require("fs");

fs.readdirSync(testDir)
  .filter((file) => file.endsWith(".js"))
  .forEach((file) => mocha.addFile(path.join(testDir, file)));

mocha.run((failures) => {
  process.exitCode = failures ? 1 : 0;
  console.log(`Testes finalizados. Falhas: ${failures}`);
});
