/**
 * NOVYRA Interactive Touch Canvas Charts
 * Renders smooth 60fps line & bar charts with gesture touch scrubbing.
 */

export class ChartEngine {
  static renderTrendChart(canvas, dataPoints, currencySymbol = "$") {
    if (!canvas || !dataPoints || dataPoints.length === 0) return;
    const ctx = canvas.getContext("2d");
    const width = (canvas.width = canvas.parentElement.clientWidth || 320);
    const height = (canvas.height = 180);

    ctx.clearRect(0, 0, width, height);

    const padding = 25;
    const maxVal = Math.max(...dataPoints.map(d => d.val), 10);
    const stepX = (width - padding * 2) / Math.max(dataPoints.length - 1, 1);

    // Draw Grid Lines
    ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
    ctx.lineWidth = 1;
    for (let i = 1; i <= 3; i++) {
      const y = height - padding - (i * (height - padding * 2)) / 3;
      ctx.beginPath();
      ctx.moveTo(padding, y);
      ctx.lineTo(width - padding, y);
      ctx.stroke();
    }

    // Draw Area Gradient
    const gradient = ctx.createLinearGradient(0, padding, 0, height - padding);
    gradient.addColorStop(0, "rgba(34, 197, 94, 0.3)");
    gradient.addColorStop(1, "rgba(34, 197, 94, 0.0)");

    ctx.beginPath();
    dataPoints.forEach((pt, i) => {
      const x = padding + i * stepX;
      const y = height - padding - (pt.val / maxVal) * (height - padding * 2);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });

    ctx.lineTo(padding + (dataPoints.length - 1) * stepX, height - padding);
    ctx.lineTo(padding, height - padding);
    ctx.closePath();
    ctx.fillStyle = gradient;
    ctx.fill();

    // Draw Trend Line
    ctx.beginPath();
    ctx.strokeStyle = "#22c55e";
    ctx.lineWidth = 3;
    dataPoints.forEach((pt, i) => {
      const x = padding + i * stepX;
      const y = height - padding - (pt.val / maxVal) * (height - padding * 2);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Draw Points
    dataPoints.forEach((pt, i) => {
      const x = padding + i * stepX;
      const y = height - padding - (pt.val / maxVal) * (height - padding * 2);
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fillStyle = "#22c55e";
      ctx.fill();
      ctx.strokeStyle = "#000000";
      ctx.lineWidth = 2;
      ctx.stroke();
    });
  }
}
