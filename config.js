require("dotenv").config()
const ymalSys = require("yaml")
const fs = require("fs")

const configurationPath = process.env.CONFIG_PATH || "./fiberhome.yml"
console.log("[Config]: Load file : "+configurationPath)
let configuration = []

if(!!fs.existsSync(configurationPath) && !!fs.lstatSync(configurationPath)?.isFile()) {
  const parserData = ymalSys.parse(fs.readFileSync(configurationPath, "utf-8"))
  configuration = (parserData?.services||[])
  console.log("[Config]: Field:", parserData)
}

module.exports = configuration