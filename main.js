const express = require("express")
const config = require("./config")
const metricBuilder = require("./lib/metrics-builder")
const fetcherData = require("./lib/data-fetcher")

const app = express()
const port = process.env.PORT || 3502
const host = process.env.HOST || "127.0.0.1"

app.use("/metrics", async (req, res) => {
  console.log("[Debug]: Running... fetching data metrics")
  res.setHeader("Content-Type", "text/plain; version=0.0.4; charset=utf-8; escaping=underscores")
  try {
    const fetchingConfig = config.map(a => ({
      identify: a.identify,
      host: a.host,
      username: a.username,
      password: a.password
    }))
    const fetchdata = fetchingConfig.map(a => fetcherData(a))
    const dataResult = await Promise.all(fetchdata)
    metricBuilder.updateRouterMetrics(dataResult.filter(c => c !== null))
    return res.send(await metricBuilder.registry.metrics())
  } catch(e) {
    console.log("Error Request /metrics:", e)
    return res.send("# TYPE ...")
  }
})
app.use("/api/json", async (req, res) => {
  console.log("[Debug]: Running... fetching data json")
  res.setHeader("Content-Type", "text/plain; version=0.0.4; charset=utf-8; escaping=underscores")
  try {
    const fetchingConfig = config.map(a => ({
      identify: a.identify,
      host: a.host,
      username: a.username,
      password: a.password
    }))
    const fetchdata = fetchingConfig.map(a => fetcherData(a))
    const dataResult = await Promise.all(fetchdata)
    return res.json(dataResult)
  } catch(e) {
    console.log("Error Request /api/json:", e)
    return res.json([])
  }
})

app.listen(port, host, () => {
  console.log(`[Server] Running metric: http://${host}:${port}/metrics`)
})