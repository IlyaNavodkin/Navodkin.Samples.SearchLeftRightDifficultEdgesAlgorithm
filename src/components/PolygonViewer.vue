<template>
  <div class="polygon-viewer">
    <canvas
      ref="canvasRef"
      :width="canvasWidth"
      :height="canvasHeight"
      @click="handleCanvasClick"
    ></canvas>
    <div class="controls">
      <button @click="loadExample1">Example 1</button>
      <button @click="loadExample2">Example 2</button>
      <button @click="loadExample3">Example 3</button>
      <button @click="loadExample4">Example 4</button>
      <button @click="loadExample5">Example 5</button>
      <button @click="loadExample6">Example 6</button>
      <button @click="loadExample7">Example 7</button>
      <button @click="classifyEdges" :disabled="!polygon.edges.length">
        Classify
      </button>
      <button @click="clearCanvas">Clear</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from "vue";
import { Edge, ClassifiedEdges } from "../types/polygon";
import { classifyEdges as classifyEdgesUtil } from "../utils/polygonUtils";

const canvasRef = ref<HTMLCanvasElement | null>(null);
const canvasWidth = 800;
const canvasHeight = 600;

const polygon = ref<{ edges: Edge[] }>({ edges: [] });
const classified = ref<ClassifiedEdges | null>(null);

// Example 1: Complex polygon with notches
const example1: Edge[] = [
  { start: { x: 100, y: 50 }, end: { x: 700, y: 50 }, color: "black" },
  { start: { x: 100, y: 50 }, end: { x: 100, y: 150 }, color: "red" },
  { start: { x: 100, y: 150 }, end: { x: 150, y: 150 }, color: "red" },
  { start: { x: 150, y: 150 }, end: { x: 150, y: 250 }, color: "red" },
  { start: { x: 150, y: 250 }, end: { x: 100, y: 250 }, color: "red" },
  { start: { x: 100, y: 250 }, end: { x: 100, y: 350 }, color: "red" },
  { start: { x: 100, y: 350 }, end: { x: 150, y: 350 }, color: "red" },
  { start: { x: 150, y: 350 }, end: { x: 150, y: 450 }, color: "red" },
  { start: { x: 150, y: 450 }, end: { x: 100, y: 450 }, color: "red" },
  { start: { x: 100, y: 450 }, end: { x: 100, y: 550 }, color: "red" },
  { start: { x: 100, y: 550 }, end: { x: 300, y: 550 }, color: "black" },
  { start: { x: 300, y: 550 }, end: { x: 300, y: 400 }, color: "black" },
  { start: { x: 300, y: 400 }, end: { x: 500, y: 400 }, color: "black" },
  { start: { x: 500, y: 400 }, end: { x: 500, y: 550 }, color: "black" },
  { start: { x: 500, y: 550 }, end: { x: 700, y: 550 }, color: "black" },
  { start: { x: 700, y: 550 }, end: { x: 700, y: 400 }, color: "red" },
  { start: { x: 700, y: 400 }, end: { x: 650, y: 400 }, color: "red" },
  { start: { x: 650, y: 400 }, end: { x: 650, y: 200 }, color: "red" },
  { start: { x: 650, y: 200 }, end: { x: 700, y: 200 }, color: "red" },
  { start: { x: 700, y: 200 }, end: { x: 700, y: 50 }, color: "red" },
];

// Example 2: Simple rectangle
const example2: Edge[] = [
  { start: { x: 200, y: 100 }, end: { x: 600, y: 100 }, color: "black" },
  { start: { x: 600, y: 100 }, end: { x: 600, y: 500 }, color: "red" },
  { start: { x: 600, y: 500 }, end: { x: 200, y: 500 }, color: "black" },
  { start: { x: 200, y: 500 }, end: { x: 200, y: 100 }, color: "red" },
];

// Example 3: L-shaped polygon
const example3: Edge[] = [
  { start: { x: 150, y: 100 }, end: { x: 500, y: 100 }, color: "black" },
  { start: { x: 500, y: 100 }, end: { x: 500, y: 300 }, color: "red" },
  { start: { x: 500, y: 300 }, end: { x: 350, y: 300 }, color: "black" },
  { start: { x: 350, y: 300 }, end: { x: 350, y: 500 }, color: "red" },
  { start: { x: 350, y: 500 }, end: { x: 150, y: 500 }, color: "black" },
  { start: { x: 150, y: 500 }, end: { x: 150, y: 100 }, color: "red" },
];

// Example 4: T-shaped polygon
const example4: Edge[] = [
  { start: { x: 200, y: 100 }, end: { x: 600, y: 100 }, color: "black" },
  { start: { x: 600, y: 100 }, end: { x: 600, y: 300 }, color: "red" },
  { start: { x: 600, y: 300 }, end: { x: 500, y: 300 }, color: "black" },
  { start: { x: 500, y: 300 }, end: { x: 500, y: 500 }, color: "red" },
  { start: { x: 500, y: 500 }, end: { x: 300, y: 500 }, color: "black" },
  { start: { x: 300, y: 500 }, end: { x: 300, y: 300 }, color: "red" },
  { start: { x: 300, y: 300 }, end: { x: 200, y: 300 }, color: "black" },
  { start: { x: 200, y: 300 }, end: { x: 200, y: 100 }, color: "red" },
];

// Example 5: Polygon with multiple notches on both sides
const example5: Edge[] = [
  { start: { x: 100, y: 100 }, end: { x: 700, y: 100 }, color: "black" },
  { start: { x: 700, y: 100 }, end: { x: 700, y: 200 }, color: "red" },
  { start: { x: 700, y: 200 }, end: { x: 600, y: 200 }, color: "black" },
  { start: { x: 600, y: 200 }, end: { x: 600, y: 300 }, color: "red" },
  { start: { x: 600, y: 300 }, end: { x: 700, y: 300 }, color: "black" },
  { start: { x: 700, y: 300 }, end: { x: 700, y: 400 }, color: "red" },
  { start: { x: 700, y: 400 }, end: { x: 600, y: 400 }, color: "black" },
  { start: { x: 600, y: 400 }, end: { x: 600, y: 500 }, color: "red" },
  { start: { x: 600, y: 500 }, end: { x: 100, y: 500 }, color: "black" },
  { start: { x: 100, y: 500 }, end: { x: 100, y: 400 }, color: "red" },
  { start: { x: 100, y: 400 }, end: { x: 200, y: 400 }, color: "black" },
  { start: { x: 200, y: 400 }, end: { x: 200, y: 300 }, color: "red" },
  { start: { x: 200, y: 300 }, end: { x: 100, y: 300 }, color: "black" },
  { start: { x: 100, y: 300 }, end: { x: 100, y: 200 }, color: "red" },
  { start: { x: 100, y: 200 }, end: { x: 200, y: 200 }, color: "black" },
  { start: { x: 200, y: 200 }, end: { x: 200, y: 100 }, color: "red" },
  { start: { x: 200, y: 100 }, end: { x: 100, y: 100 }, color: "black" },
];

// Example 6: Trapezoid
const example6: Edge[] = [
  { start: { x: 150, y: 150 }, end: { x: 650, y: 150 }, color: "black" },
  { start: { x: 650, y: 150 }, end: { x: 600, y: 450 }, color: "red" },
  { start: { x: 600, y: 450 }, end: { x: 200, y: 450 }, color: "black" },
  { start: { x: 200, y: 450 }, end: { x: 150, y: 150 }, color: "red" },
];

// Example 7: Polygon with stepped edges
const example7: Edge[] = [
  { start: { x: 100, y: 100 }, end: { x: 300, y: 100 }, color: "black" },
  { start: { x: 300, y: 100 }, end: { x: 300, y: 200 }, color: "red" },
  { start: { x: 300, y: 200 }, end: { x: 500, y: 200 }, color: "black" },
  { start: { x: 500, y: 200 }, end: { x: 500, y: 300 }, color: "red" },
  { start: { x: 500, y: 300 }, end: { x: 700, y: 300 }, color: "black" },
  { start: { x: 700, y: 300 }, end: { x: 700, y: 500 }, color: "red" },
  { start: { x: 700, y: 500 }, end: { x: 500, y: 500 }, color: "black" },
  { start: { x: 500, y: 500 }, end: { x: 500, y: 400 }, color: "red" },
  { start: { x: 500, y: 400 }, end: { x: 300, y: 400 }, color: "black" },
  { start: { x: 300, y: 400 }, end: { x: 300, y: 300 }, color: "red" },
  { start: { x: 300, y: 300 }, end: { x: 100, y: 300 }, color: "black" },
  { start: { x: 100, y: 300 }, end: { x: 100, y: 100 }, color: "red" },
];

function loadExample1() {
  polygon.value = { edges: [...example1] };
  classified.value = null;
  drawPolygon();
}

function loadExample2() {
  polygon.value = { edges: [...example2] };
  classified.value = null;
  drawPolygon();
}

function loadExample3() {
  polygon.value = { edges: [...example3] };
  classified.value = null;
  drawPolygon();
}

function loadExample4() {
  polygon.value = { edges: [...example4] };
  classified.value = null;
  drawPolygon();
}

function loadExample5() {
  polygon.value = { edges: [...example5] };
  classified.value = null;
  drawPolygon();
}

function loadExample6() {
  polygon.value = { edges: [...example6] };
  classified.value = null;
  drawPolygon();
}

function loadExample7() {
  polygon.value = { edges: [...example7] };
  classified.value = null;
  drawPolygon();
}

function clearCanvas() {
  polygon.value = { edges: [] };
  classified.value = null;
  drawPolygon();
}

function classifyEdges() {
  if (!polygon.value.edges.length) return;

  classified.value = classifyEdgesUtil(polygon.value.edges);
  drawPolygon();
}

function drawPolygon() {
  const canvas = canvasRef.value;
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Очищаем canvas
  ctx.clearRect(0, 0, canvasWidth, canvasHeight);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  if (!polygon.value.edges.length) return;

  // Находим границы полигона для масштабирования
  const allPoints = polygon.value.edges.flatMap((e) => [e.start, e.end]);
  const minX = Math.min(...allPoints.map((p) => p.x));
  const maxX = Math.max(...allPoints.map((p) => p.x));
  const minY = Math.min(...allPoints.map((p) => p.y));
  const maxY = Math.max(...allPoints.map((p) => p.y));

  const scaleX = (canvasWidth - 40) / (maxX - minX || 1);
  const scaleY = (canvasHeight - 40) / (maxY - minY || 1);
  const scale = Math.min(scaleX, scaleY);

  const offsetX = 20 - minX * scale;
  const offsetY = 20 - minY * scale;

  // Функция преобразования координат
  const transform = (p: { x: number; y: number }) => ({
    x: p.x * scale + offsetX,
    y: p.y * scale + offsetY,
  });

  // Функция для сравнения edges
  const edgesEqual = (e1: Edge, e2: Edge) => {
    const eps = 0.001;
    return (
      (Math.abs(e1.start.x - e2.start.x) < eps &&
        Math.abs(e1.start.y - e2.start.y) < eps &&
        Math.abs(e1.end.x - e2.end.x) < eps &&
        Math.abs(e1.end.y - e2.end.y) < eps) ||
      (Math.abs(e1.start.x - e2.end.x) < eps &&
        Math.abs(e1.start.y - e2.end.y) < eps &&
        Math.abs(e1.end.x - e2.start.x) < eps &&
        Math.abs(e1.end.y - e2.start.y) < eps)
    );
  };

  // Рисуем все edges
  polygon.value.edges.forEach((edge) => {
    const start = transform(edge.start);
    const end = transform(edge.end);

    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(end.x, end.y);

    // Если есть классификация, используем цвета для левых/правых граней
    if (classified.value) {
      const isLeftEdge = classified.value.leftEdges.some((e) =>
        edgesEqual(e, edge)
      );
      const isRightEdge = classified.value.rightEdges.some((e) =>
        edgesEqual(e, edge)
      );

      if (isLeftEdge) {
        ctx.strokeStyle = "#ff0000"; // Красный для левых
        ctx.lineWidth = 3;
      } else if (isRightEdge) {
        ctx.strokeStyle = "#0000ff"; // Синий для правых
        ctx.lineWidth = 3;
      } else {
        ctx.strokeStyle = edge.color === "red" ? "#ff6666" : "#333333";
        ctx.lineWidth = 1;
      }
    } else {
      // Исходные цвета
      ctx.strokeStyle = edge.color === "red" ? "#ff0000" : "#000000";
      ctx.lineWidth = 2;
    }

    ctx.stroke();
  });

  // Рисуем крайние точки
  if (classified.value?.extremePoints) {
    const { leftTop, leftBottom, rightTop, rightBottom } =
      classified.value.extremePoints;

    const drawPoint = (
      point: { x: number; y: number } | undefined,
      color: string
    ) => {
      if (!point) return;
      const p = transform(point);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
      ctx.fill();
    };

    drawPoint(leftTop, "#00ff00");
    drawPoint(leftBottom, "#00ff00");
    drawPoint(rightTop, "#ffff00");
    drawPoint(rightBottom, "#ffff00");
  }
}

function handleCanvasClick(event: MouseEvent) {
  const canvas = canvasRef.value;
  if (!canvas) return;

  const rect = canvas.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;

  // Можно добавить интерактивное добавление точек
  console.log("Click at:", x, y);
}

watch(() => polygon.value.edges, drawPolygon, { deep: true });
watch(() => classified.value, drawPolygon, { deep: true });

onMounted(() => {
  drawPolygon();
});
</script>

<style scoped>
.polygon-viewer {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

canvas {
  border: 1px solid #000;
  background: white;
}

.controls {
  display: flex;
  gap: 5px;
}

button {
  padding: 5px 10px;
  cursor: pointer;
  border: 1px solid #000;
  background: #fff;
}

button:disabled {
  background: #ccc;
  cursor: not-allowed;
}
</style>
