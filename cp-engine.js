export function analyze(data) {

  return {
    signal: "WAIT",
    confidence: 75,
    reason: [
      "トレンド確認中",
      "抵抗帯付近",
      "ブレイク待ち"
    ]
  };

}
