function escapeField(value) {
  return value.replace(/[\\;,":]/g, "\\$&");
}

export function wifiPayload(ssid, security, password, hidden) {
  if (!ssid.trim() || new TextEncoder().encode(ssid).length > 32)
    throw Error("Enter a network name of 1 to 32 bytes.");
  if (!["WPA", "WEP", "nopass"].includes(security))
    throw Error("Choose a supported security type.");
  if (security !== "nopass" && !password)
    throw Object.assign(Error("Enter the network password."), {
      field: "#wifi-password",
    });
  const parts = ["WIFI:T:" + security, "S:" + escapeField(ssid)];
  if (security !== "nopass") parts.push("P:" + escapeField(password));
  if (hidden) parts.push("H:true");
  return parts.join(";") + ";;";
}
