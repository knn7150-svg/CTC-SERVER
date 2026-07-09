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
    reasons.push("サポート付近で反発候補");
  }

  if (nearResistance) {
    score += 10;
    reasons.push("抵抗帯付近で反発候補");
  }

  if (rsi !== null) {
    if (rsi >= 70) {
      reasons.push("RSI高め。HIGH追いは注意");
      score -= 5;
    } else if (rsi <= 30) {
      reasons.push("RSI低め。LOW追いは注意");
      score -= 5;
    } else {
      reasons.push("RSIは中立圏");
    }
  }

  let signal = "WAIT";
  let direction = "NONE";

  if (score >= 80) {
    signal = "GO";

    if (trend === "up" && nearSupport && !nearResistance) {
      direction = "HIGH";
    } else if (trend === "down" && nearResistance && !nearSupport) {
      direction = "LOW";
    } else if (nearResistance && !nearSupport) {
      direction = "LOW";
    } else if (nearSupport && !nearResistance) {
      direction = "HIGH";
    } else {
      direction = trend === "down" ? "LOW" : "HIGH";
    }
  } else if (score <= 40) {
    signal = "STOP";
  }

  return {
    app: "CTC",
    engine: "CP Engine v1.1",
    pair,
    price,
    signal,
    direction,
    score,
    confidence: Math.min(score, 95),
    reasons,
    message:
      signal === "GO"
        ? "相棒、条件はかなり揃ってる。だが最後はチャート確認だ。"
        : signal === "WAIT"
        ? "まだ待ちだ相棒。波が整うまで引き付けよう。"
        : "今は危険だ。見送りだ相棒。"
  };
}
