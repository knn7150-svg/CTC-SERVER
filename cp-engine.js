export function analyze(data = {}) {
  const {
    pair = "UNKNOWN",
    price = null,
    trend = "neutral",
    rsi = null,
    nearResistance = false,
    nearSupport = false,
    maState = "mixed"
  } = data;

  let score = 50;
  const reasons = [];

  if (trend === "up") {
    score += 15;
    reasons.push("上昇トレンド優勢");
  } else if (trend === "down") {
    score += 15;
    reasons.push("下降トレンド優勢");
  } else {
    reasons.push("トレンドは中立");
  }

  if (maState === "aligned") {
    score += 15;
    reasons.push("MAの方向が一致");
  }

  if (nearSupport) {
    score += 10;
    reasons.push("
