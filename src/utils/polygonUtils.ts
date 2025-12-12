import { Point, Edge, ClassifiedEdges } from '../types/polygon'

/**
 * Вычисляет нормаль PlanarFace
 * Для 2D полигона нормаль всегда направлена "вверх" (z=1)
 */
export function getPlanarFaceNormal(): Point {
  return { x: 0, y: 0, z: 1 }
}

/**
 * Определяет направление "земли" - плоскость с нормалью z=1
 * В 2D это просто плоскость XY
 */
export function getGroundPlane() {
  return {
    normal: { x: 0, y: 0, z: 1 },
    // В 2D "земля" - это плоскость XY
  }
}

/**
 * Находит все крайние точки полигона
 */
export function findExtremePoints(edges: Edge[]): {
  leftTop?: Point
  leftBottom?: Point
  rightTop?: Point
  rightBottom?: Point
  allPoints: Point[]
} {
  const allPoints: Point[] = []
  
  // Собираем все уникальные точки из всех edges
  edges.forEach(edge => {
    allPoints.push(edge.start, edge.end)
  })

  // Удаляем дубликаты точек (с небольшой погрешностью)
  const uniquePoints = removeDuplicatePoints(allPoints)

  if (uniquePoints.length === 0) {
    return { allPoints: [] }
  }

  // Находим самую левую и самую правую точки
  const leftmostX = Math.min(...uniquePoints.map(p => p.x))
  const rightmostX = Math.max(...uniquePoints.map(p => p.x))

  // Находим самую верхнюю и самую нижнюю точки
  const topmostY = Math.min(...uniquePoints.map(p => p.y))
  const bottommostY = Math.max(...uniquePoints.map(p => p.y))

  // Находим точки на левой границе
  const leftPoints = uniquePoints.filter(p => Math.abs(p.x - leftmostX) < 0.001)
  const leftTop = leftPoints.reduce((min, p) => p.y < min.y ? p : min, leftPoints[0])
  const leftBottom = leftPoints.reduce((max, p) => p.y > max.y ? p : max, leftPoints[0])

  // Находим точки на правой границе
  const rightPoints = uniquePoints.filter(p => Math.abs(p.x - rightmostX) < 0.001)
  const rightTop = rightPoints.reduce((min, p) => p.y < min.y ? p : min, rightPoints[0])
  const rightBottom = rightPoints.reduce((max, p) => p.y > max.y ? p : max, rightPoints[0])

  return {
    leftTop,
    leftBottom,
    rightTop,
    rightBottom,
    allPoints: uniquePoints,
  }
}

/**
 * Удаляет дубликаты точек с учетом погрешности
 */
function removeDuplicatePoints(points: Point[]): Point[] {
  const unique: Point[] = []
  const epsilon = 0.001

  for (const point of points) {
    const isDuplicate = unique.some(
      p => Math.abs(p.x - point.x) < epsilon && Math.abs(p.y - point.y) < epsilon
    )
    if (!isDuplicate) {
      unique.push(point)
    }
  }

  return unique
}

/**
 * Проверяет, содержит ли edge указанную точку
 */
function edgeContainsPoint(edge: Edge, point: Point, epsilon = 0.001): boolean {
  const dx = edge.end.x - edge.start.x
  const dy = edge.end.y - edge.start.y
  const length = Math.sqrt(dx * dx + dy * dy)

  if (length < epsilon) {
    // Edge - это точка
    return (
      Math.abs(edge.start.x - point.x) < epsilon &&
      Math.abs(edge.start.y - point.y) < epsilon
    )
  }

  // Проверяем, лежит ли точка на линии edge
  const t = ((point.x - edge.start.x) * dx + (point.y - edge.start.y) * dy) / (length * length)
  
  if (t < 0 || t > 1) {
    return false
  }

  const projX = edge.start.x + t * dx
  const projY = edge.start.y + t * dy

  return (
    Math.abs(projX - point.x) < epsilon &&
    Math.abs(projY - point.y) < epsilon
  )
}

/**
 * Сравнивает две точки на равенство
 */
function pointsEqual(p1: Point, p2: Point, epsilon = 0.001): boolean {
  return Math.abs(p1.x - p2.x) < epsilon && Math.abs(p1.y - p2.y) < epsilon
}

/**
 * Сравнивает два edges на равенство
 */
function edgesEqual(edge1: Edge, edge2: Edge, epsilon = 0.001): boolean {
  return (
    (pointsEqual(edge1.start, edge2.start, epsilon) && pointsEqual(edge1.end, edge2.end, epsilon)) ||
    (pointsEqual(edge1.start, edge2.end, epsilon) && pointsEqual(edge1.end, edge2.start, epsilon))
  )
}

/**
 * Получает другую точку edge (не ту, которая передана)
 */
function getOtherPoint(edge: Edge, point: Point): Point | null {
  if (pointsEqual(edge.start, point)) {
    return edge.end
  }
  if (pointsEqual(edge.end, point)) {
    return edge.start
  }
  return null
}

/**
 * Проверяет, содержит ли массив точек указанную точку
 */
function pointArrayContains(points: Point[], point: Point): boolean {
  return points.some(p => pointsEqual(p, point))
}

/**
 * Находит все edges, которые содержат указанную точку
 */
function findEdgesContainingPoint(edges: Edge[], point: Point): Edge[] {
  return edges.filter(edge => 
    pointsEqual(edge.start, point) || pointsEqual(edge.end, point)
  )
}

/**
 * Обход граней от начальной точки
 * Собирает все edges пути, пока не упремся в точку противоположной стороны (провал) 
 * или точку той же стороны (успех)
 * @param startPoint - начальная точка
 * @param sameSidePoints - массив точек той же стороны (успех)
 * @param oppositePoints - массив точек противоположной стороны (провал)
 * @param edges - все edges полигона
 * @param visitedEdges - уже посещенные edges
 * @param visitedPoints - уже посещенные точки (для предотвращения циклов)
 * @returns массив edges пути или null если провал
 */
function traverseEdges(
  startPoint: Point,
  sameSidePoints: Point[],
  oppositePoints: Point[],
  edges: Edge[],
  visitedEdges: Edge[],
  visitedPoints: Point[] = []
): Edge[] | null {
  // Если начальная точка уже посещена - цикл, пропускаем
  if (visitedPoints.some(p => pointsEqual(p, startPoint))) {
    return null
  }

  // Если начальная точка - это точка той же стороны (но не стартовая), успех
  if (visitedEdges.length > 0 && pointArrayContains(sameSidePoints, startPoint)) {
    return visitedEdges
  }

  // Если начальная точка - это точка противоположной стороны, провал
  if (pointArrayContains(oppositePoints, startPoint)) {
    return null
  }

  const newVisitedPoints = [...visitedPoints, startPoint]

  // Находим все edges, которые содержат текущую точку
  const availableEdges = findEdgesContainingPoint(edges, startPoint)
    .filter(edge => !visitedEdges.some(e => edgesEqual(e, edge)))

  // Перебираем все доступные edges
  for (const edge of availableEdges) {
    const nextPoint = getOtherPoint(edge, startPoint)
    if (!nextPoint) continue

    // Если edge ведет к точке противоположной стороны - это провал, берем другой edge
    if (pointArrayContains(oppositePoints, nextPoint)) {
      continue
    }

    // Продолжаем обход
    const newVisitedEdges = [...visitedEdges, edge]
    const result = traverseEdges(
      nextPoint,
      sameSidePoints,
      oppositePoints,
      edges,
      newVisitedEdges,
      newVisitedPoints
    )

    // Если нашли путь - возвращаем его
    if (result !== null) {
      return result
    }
  }

  // Не нашли путь
  return null
}

/**
 * Основной алгоритм: находит левые и правые грани полигона
 * Алгоритм:
 * 1. Найти крайние точки и разместить в leftPointArray[] и rightPointArray[]
 * 2. Начать обход с крайних точек (правой и левой стороны)
 * 3. Перебирать edges: если edge ведет к точке противоположной стороны - провал, берем другой edge
 * 4. Останавливаться когда упремся в точку противоположной стороны (провал) или точку той же стороны (успех)
 */
export function classifyEdges(edges: Edge[]): ClassifiedEdges {
  const extremePoints = findExtremePoints(edges)
  const { leftTop, leftBottom, rightTop, rightBottom } = extremePoints

  // Шаг 1: Размещаем крайние точки в массивы
  const leftPointArray: Point[] = []
  const rightPointArray: Point[] = []

  if (leftTop) leftPointArray.push(leftTop)
  if (leftBottom) leftPointArray.push(leftBottom)
  if (rightTop) rightPointArray.push(rightTop)
  if (rightBottom) rightPointArray.push(rightBottom)

  const leftEdges: Edge[] = []
  const rightEdges: Edge[] = []

  // Шаг 2 и 3: Обход с правой и левой стороны
  // Начинаем с каждой крайней точки и ищем путь до другой крайней точки той же стороны
  
  // Обход с правой стороны
  for (let i = 0; i < rightPointArray.length; i++) {
    for (let j = 0; j < rightPointArray.length; j++) {
      if (i === j) continue
      
      const startPoint = rightPointArray[i]
      const targetPoints = rightPointArray.filter((_, idx) => idx !== i)
      
      const path = traverseEdges(startPoint, targetPoints, leftPointArray, edges, [], [])
      if (path && path.length > 0) {
        // Успех - все edges пути отмечаем как правые
        path.forEach(edge => {
          if (!rightEdges.some(e => edgesEqual(e, edge))) {
            rightEdges.push(edge)
          }
        })
      }
    }
  }

  // Обход с левой стороны
  for (let i = 0; i < leftPointArray.length; i++) {
    for (let j = 0; j < leftPointArray.length; j++) {
      if (i === j) continue
      
      const startPoint = leftPointArray[i]
      const targetPoints = leftPointArray.filter((_, idx) => idx !== i)
      
      const path = traverseEdges(startPoint, targetPoints, rightPointArray, edges, [], [])
      if (path && path.length > 0) {
        // Успех - все edges пути отмечаем как левые
        path.forEach(edge => {
          if (!leftEdges.some(e => edgesEqual(e, edge))) {
            leftEdges.push(edge)
          }
        })
      }
    }
  }

  // Дополнительно: если есть только одна крайняя точка с каждой стороны,
  // ищем edges, которые содержат эти точки и не ведут к противоположной стороне
  if (rightPointArray.length === 1 && leftPointArray.length === 1) {
    const rightPoint = rightPointArray[0]
    const leftPoint = leftPointArray[0]

    // Находим edges, содержащие правую точку
    const rightPointEdges = findEdgesContainingPoint(edges, rightPoint)
    rightPointEdges.forEach(edge => {
      const otherPoint = getOtherPoint(edge, rightPoint)
      if (otherPoint && !pointsEqual(otherPoint, leftPoint)) {
        if (!rightEdges.some(e => edgesEqual(e, edge))) {
          rightEdges.push(edge)
        }
      }
    })

    // Находим edges, содержащие левую точку
    const leftPointEdges = findEdgesContainingPoint(edges, leftPoint)
    leftPointEdges.forEach(edge => {
      const otherPoint = getOtherPoint(edge, leftPoint)
      if (otherPoint && !pointsEqual(otherPoint, rightPoint)) {
        if (!leftEdges.some(e => edgesEqual(e, edge))) {
          leftEdges.push(edge)
        }
      }
    })
  }

  return {
    leftEdges,
    rightEdges,
    extremePoints: {
      leftTop,
      leftBottom,
      rightTop,
      rightBottom,
    },
  }
}

