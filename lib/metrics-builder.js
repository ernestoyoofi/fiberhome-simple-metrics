const client = require("prom-client")

const registry = new client.Registry()
registry.setDefaultLabels({ job: "fiberhome_router_exporter" })

const routerInfoGauge = new client.Gauge({
  name: "router_info",
  help: "Router static information (model, os, mac, ip).",
  labelNames: [
    "identify",
    "sn",
    "model",
    "os",
    "mac_address",
    "ip_address"
  ],
  registers: [registry],
})
const cpuUsageGauge = new client.Gauge({
  name: "router_cpu_usage_percent",
  help: "CPU usage percentage.",
  labelNames: ["identify","sn"],
  registers: [registry],
})
const voltageGauge = new client.Gauge({
  name: "router_supply_voltage_volts",
  help: "Transceiver supply voltage in Volts.",
  labelNames: ["identify","sn"],
  registers: [registry],
})
const txPowerGauge = new client.Gauge({
  name: "router_pon_tx_power_dbm",
  help: "PON transmitted optical power in dBm.",
  labelNames: ["identify","sn"],
  registers: [registry],
})
const rxPowerGauge = new client.Gauge({
  name: "router_pon_rx_power_dbm",
  help: "PON received optical power in dBm.",
  labelNames: ["identify","sn"],
  registers: [registry],
})
const ramTotalBytesGauge = new client.Gauge({
  name: "router_ram_total_bytes",
  help: "Total RAM available in bytes.",
  labelNames: ["identify","sn"],
  registers: [registry],
})
const ramUsedBytesGauge = new client.Gauge({
  name: "router_ram_used_bytes",
  help: "Used RAM in bytes.",
  labelNames: ["identify","sn"],
  registers: [registry],
})
const ramFreeBytesGauge = new client.Gauge({
  name: "router_ram_free_bytes",
  help: "Free RAM in bytes.",
  labelNames: ["identify","sn"],
  registers: [registry],
})
const wlanRouters = new client.Gauge({
  name: "router_wlan",
  help: "WLan Router",
  labelNames: ["identify", "sn", "type", "ssid", "b_ssid", "standar", "preshare"],
  registers: [registry],
})
const clientUptime = new client.Gauge({
  name: "router_lan_client",
  help: "Client connect to router",
  labelNames: ["identify", "sn", "mac_address", "device_type", "ip_address", "hostname", "lease"],
  registers: [registry],
})
const lanStatusGauge = new client.Gauge({
  name: "router_lan_status",
  help: "LAN Port link status (1=Up, 0=Down).",
  labelNames: ["identify", "sn", "port"],
  registers: [registry],
})

function updateRouterMetrics(routersDataArray) {
  registry.resetMetrics()
  for(const routerData of routersDataArray) {
    const commonLabels = {
      sn: routerData.manufacture_sn,
      identify: routerData.identify
    }
    routerInfoGauge.set({
      identify: routerData.identify,
      sn: routerData.manufacture_sn,
      model: routerData.manufacture_model,
      os: routerData.os.replace(/[^a-zA-Z0-9_:]/g, '_'),
      mac_address: routerData.mac_address,
      ip_address: routerData.ip_address
    }, 1)
    cpuUsageGauge.set(commonLabels, routerData.cpu_usage)
    voltageGauge.set(commonLabels, routerData.voltage)
    txPowerGauge.set(commonLabels, routerData.tx_power)
    rxPowerGauge.set(commonLabels, routerData.rx_power)
    ramTotalBytesGauge.set(commonLabels, routerData.ram_total)
    ramUsedBytesGauge.set(commonLabels, routerData.ram_usage)
    ramFreeBytesGauge.set(commonLabels, routerData.ram_free)
    if(routerData.wlan && Array.isArray(routerData.wlan)) {
      for(const wlanRouter of routerData.wlan) {
        const lanLabels = {
          ...commonLabels,
          ssid: wlanRouter.ssid,
          b_ssid: wlanRouter.b_ssid,
          standar: wlanRouter.standar,
          preshare: wlanRouter.preshare,
        }
        wlanRouters.set({ ...lanLabels, type: "bytes_sent" }, wlanRouter.total_bytes_sent)
        wlanRouters.set({ ...lanLabels, type: "bytes_received" }, -(wlanRouter.total_bytes_received))
        wlanRouters.set({ ...lanLabels, type: "packets_sent" }, wlanRouter.total_packets_sent)
        wlanRouters.set({ ...lanLabels, type: "packets_received" }, -(wlanRouter.total_packets_received))
      }
    }
    if(routerData.client && Array.isArray(routerData.client)) {
      for(const client of routerData.client) {
        const lanLabels = {
          ...commonLabels,
          mac_address: client.mac_address,
          ip_address: client.ip_address,
          device_type: client.device_type,
          hostname: client.hostname,
          lease: client.lease
        }
        clientUptime.set(lanLabels, client.uptime)
      }
    }
    if(routerData.lan && Array.isArray(routerData.lan)) {
      for(const port of routerData.lan) {
        const portLabel = port.label.replace(' ', '_')
        const lanLabels = { ...commonLabels, port: portLabel }
        lanStatusGauge.set(lanLabels, port.is_active)
      }
    }
  }
}

module.exports = {
  updateRouterMetrics,
  registry,
}