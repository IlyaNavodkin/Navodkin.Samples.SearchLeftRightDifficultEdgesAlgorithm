// Точка в 2D пространстве
export interface Point {
  x: number
  y: number
  z?: number // Для нормалей
}

// Ребро полигона
export interface Edge {
  start: Point
  end: Point
  color?: 'black' | 'red'
}

// Полигон с гранями
export interface Polygon {
  edges: Edge[]
  normal?: Point // Нормаль PlanarFace (для 2D это будет {x: 0, y: 0, z: 1})
}

// Классифицированные грани
export interface ClassifiedEdges {
  leftEdges: Edge[]
  rightEdges: Edge[]
  extremePoints: {
    leftTop?: Point
    leftBottom?: Point
    rightTop?: Point
    rightBottom?: Point
  }
}

