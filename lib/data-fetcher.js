const axios = require("axios")
const simpleCache = require("./simple-cache")
const aesScript = require("./aes")

const ajaxRequest = {
  info: "http://{{host}}/cgi-bin/ajax?ajaxmethod=get_base_info&_={{math}}",
  infowlan: "http://{{host}}/cgi-bin/ajax?ajaxmethod=get_wifi_status&_={{math}}",
  infolan: "http://{{host}}/cgi-bin/ajax?ajaxmethod=get_lan_status&_={{math}}",
  refresh_token: "http://{{host}}/cgi-bin/ajax?ajaxmethod=get_refresh_sessionid&_={{math}}",
  info_login: "http://{{host}}/cgi-bin/ajax?ajaxmethod=get_login_user&_={{math}}",
  ajax: "http://{{host}}/cgi-bin/ajax"
}

function buildAjax(key, host) {
  return String(ajaxRequest[key]||"")
    .replace(/{{host}}/g, host)
    .replace(/{{math}}/g, Math.random())
}

async function FiberhomeOLT({ identify = "", host = "", username = "", password = "" }) {
  try {
    const cacheKey = `${identify}_${host}`
    let sessionAuth = simpleCache.get(cacheKey)
    // Login
    if(!sessionAuth) {
      const routeradmin = {
        user: String(username),
        pass: aesScript.fhencrypt(password)
      }
      const getSessionInfo = (await axios.get(buildAjax("refresh_token", host))).data?.sessionid||"null"
      const getLogin = await axios.post(
        buildAjax("ajax", host),
        `username=${routeradmin.user}&loginpd=${routeradmin.pass}&port=0&sessionid=${getSessionInfo}&ajaxmethod=do_login&_=${Math.random()}`, {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded"
        }
      })
      if(getLogin.data.login_result !== 0) {
        return null
      }
      simpleCache.set(cacheKey, getSessionInfo)
      console.log("Login Info:", getLogin.data)
    }
    const requestInfo = await axios.get(buildAjax("info", host))
    const responseData = (requestInfo.data||{})
    if(!responseData?.cpu_usage) {
      simpleCache.del(cacheKey)
      return await FiberhomeOLT({
        identify: identify,
        host: host,
        username: username,
        password: password
      })
    }
    const otherRespon = (await Promise.all([
      (axios.get(buildAjax("infowlan", host))),
      (axios.get(buildAjax("infolan", host))),
    ])).map(a => (a?.data||{}))
    return {
      identify: identify,
      session: String(responseData.sessionid),
      manufacture: String(responseData.Manufacturer),
      manufacture_oui: String(responseData.ManufacturerOUI),
      manufacture_sn: String(responseData.SerialNumber),
      manufacture_model: String(responseData.ModelName),
      os: String(responseData.os_version),
      mac_address: String(responseData.brmac),
      ip_address: String(host),
      cpu_usage: Number(responseData.cpu_usage),
      ram_total: Number(responseData.mem_total),
      ram_usage: Number(responseData.mem_total) - Number(responseData.mem_free),
      ram_free: Number(responseData.mem_free),
      voltage: Number(responseData.supplyvottage),
      tx_power: Number(responseData.txpower),
      rx_power: Number(responseData.rxpower),
      wlan: (otherRespon[0]?.wifi_status||[]).map(a => ({
        ssid: a.SSID,
        b_ssid: a.BSSID,
        standar: a.Standard,
        preshare: a.PreSharedKey,
        total_bytes_sent: Number(a.TotalBytesSent),
        total_bytes_received: Number(a.TotalBytesReceived),
        total_packets_sent: Number(a.TotalPacketsSent),
        total_packets_received: Number(a.TotalPacketsReceived),
      })),
      client: (otherRespon[1]?.lan_status?.data||[]).map(a => ({
        mac_address: a.MACAddress,
        ip_address: a.IPAddress.replace(/_point_/g, "."),
        device_type: a.DeviceType,
        hostname: a.HostName,
        lease: Number(a.LeaseTimeRemaining),
        uptime: Number(a.ClientUpTime),
        interface: a.InterfaceType
      })),
      lan: [
        { 
          label: "LAN 1",
          active: responseData.lan_status_1 === "Up",
          is_active: responseData.lan_status_1 === "Up"? 1:0,
        },
        { 
          label: "LAN 2",
          active: responseData.lan_status_2 === "Up",
          is_active: responseData.lan_status_2 === "Up"? 1:0,
        },
        { 
          label: "LAN 3",
          active: responseData.lan_status_3 === "Up",
          is_active: responseData.lan_status_3 === "Up"? 1:0,
        },
        { 
          label: "LAN 4",
          active: responseData.lan_status_4 === "Up",
          is_active: responseData.lan_status_4 === "Up"? 1:0,
        },
      ],
    }
  } catch(e) {
    console.log(`[FBHome Error]: Identify: ${identify} Error:`, e)
    return null
  }
}

module.exports = FiberhomeOLT