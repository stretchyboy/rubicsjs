function rubiks(strings, ...values) {
    const raw = strings.reduce((acc, chunk, i) => acc + chunk + (values[i] ?? ""), "")
    return createRubiks(raw)
}

function createRubiks(text) {
    const lines = text.split("\n")

    while (lines.length && lines[0].trim() === "") lines.shift()
    while (lines.length && lines[lines.length - 1].trim() === "") lines.pop()

    if (lines.length !== 9) {
        throw new Error(`Rubiks net must have 9 rows, received ${lines.length}`)
    }

    const grid = lines.map((line) => line.padEnd(12, " ").slice(0, 12).split(""))

    return {
        grid,
        getHorizontal(i) { return getHorizontal(this, i) },
        setHorizontal(i, row) { return setHorizontal(this, i, row) },
        rotateHorizontal(i, turns = 1, direction = "cw") { return rotateHorizontal(this, i, turns, direction) },
        twistHorizontal(i, turns = 1, direction = "cw") { return twistHorizontal(this, i, turns, direction) },
        getVertical(i) { return getVertical(this, i) },
        setVertical(i, column) { return setVertical(this, i, column) },
        rotateVertical(i, turns = 1, direction = "cw") { return rotateVertical(this, i, turns, direction) },
        twistVertical(i, turns = 1, direction = "cw") { return twistVertical(this, i, turns, direction) },
        getFace(face) { return getFace(this, face) },
        setFace(face, edge) { return setFace(this, face, edge) },
        rotateFace(face, turns = 1, direction = "cw") { return rotateFace(this, face, turns, direction) },
        toNetString() { return this.grid.map((row) => row.join("")).join("\n") },
        toString() { return this.grid.map((row) => row.join("")).join("\n") },
        valueOf() { return this.toString() },
        [Symbol.toPrimitive](hint) {
            if (hint === "string" || hint === "default") return this.toString()
            return Number.NaN
        },
    }
}

function normalizeQuarterTurns(turns, direction) {
    const normalized = ((turns % 4) + 4) % 4
    return direction === "ccw" ? (4 - normalized) % 4 : normalized
}

function rotateRightByChunk(str, chunkSize, chunkTurns) {
    if (chunkTurns === 0) return str
    const by = (chunkSize * chunkTurns) % str.length
    return str.slice(-by) + str.slice(0, -by)
}

function parseRectangularString(str, name) {
    const rows = str.split("\n")
    if (rows.length === 0) throw new Error(`${name} must contain at least 1 row`)
    const width = rows[0].length
    if (width === 0) throw new Error(`${name} rows must not be empty`)

    for (let i = 0; i < rows.length; i += 1) {
        if (rows[i].length !== width) {
            throw new Error(`${name} must be rectangular (row ${i} has width ${rows[i].length}, expected ${width})`)
        }
    }

    return rows.map((row) => row.split(""))
}

function mapReplace(incoming, map) {
    const incomingGrid = parseRectangularString(incoming, "incoming")
    const mapGrid = parseRectangularString(map, "map")

    const incomingRows = incomingGrid.length
    const incomingCols = incomingGrid[0].length
    const mapRows = mapGrid.length
    const mapCols = mapGrid[0].length

    if (incomingRows !== mapRows + 1 || incomingCols !== mapCols + 1) {
        throw new Error("incoming must be exactly one row and one column larger than map")
    }

    for (let r = 0; r < mapRows; r += 1) {
        for (let c = 0; c < mapCols; c += 1) {
            incomingGrid[r + 1][c + 1] = mapGrid[r][c]
        }
    }

    return incomingGrid.map((row) => row.join("")).join("\n")
}

function getHorizontal(cube, i) {
    if (i < 0 || i > 2) throw new Error("Horizontal index must be 0..2")
    return cube.grid[3 + i].join("")
}

function setHorizontal(cube, i, row) {
    if (i < 0 || i > 2) throw new Error("Horizontal index must be 0..2")
    if (row.length !== 12) throw new Error("Horizontal row must be length 12")
    cube.grid[3 + i] = row.split("")
    return cube
}

function rotateHorizontal(cube, i, turns = 1, direction = "cw") {
    const quarterTurns = normalizeQuarterTurns(turns, direction)
    const current = getHorizontal(cube, i)
    const rotated = rotateRightByChunk(current, 3, quarterTurns)
    return setHorizontal(cube, i, rotated)
}

function getVertical(cube, i) {
    if (i < 0 || i > 2) throw new Error("Vertical index must be 0..2")

    const up = [cube.grid[0][3 + i], cube.grid[1][3 + i], cube.grid[2][3 + i]]
    const front = [cube.grid[3][3 + i], cube.grid[4][3 + i], cube.grid[5][3 + i]]
    const down = [cube.grid[6][3 + i], cube.grid[7][3 + i], cube.grid[8][3 + i]]
    const back = [cube.grid[5][11 - i], cube.grid[4][11 - i], cube.grid[3][11 - i]]

    return [...up, ...front, ...down, ...back].join("")
}

function setVertical(cube, i, column) {
    if (i < 0 || i > 2) throw new Error("Vertical index must be 0..2")
    if (column.length !== 12) throw new Error("Vertical column must be length 12")

    const chars = column.split("")

    cube.grid[0][3 + i] = chars[0]
    cube.grid[1][3 + i] = chars[1]
    cube.grid[2][3 + i] = chars[2]

    cube.grid[3][3 + i] = chars[3]
    cube.grid[4][3 + i] = chars[4]
    cube.grid[5][3 + i] = chars[5]

    cube.grid[6][3 + i] = chars[6]
    cube.grid[7][3 + i] = chars[7]
    cube.grid[8][3 + i] = chars[8]

    cube.grid[5][11 - i] = chars[9]
    cube.grid[4][11 - i] = chars[10]
    cube.grid[3][11 - i] = chars[11]

    return cube
}

function rotateVertical(cube, i, turns = 1, direction = "cw") {
    const quarterTurns = normalizeQuarterTurns(turns, direction)
    const current = getVertical(cube, i)
    const rotated = rotateRightByChunk(current, 3, quarterTurns)
    return setVertical(cube, i, rotated)
}

function oppositeDirection(direction) {
    return direction === "ccw" ? "cw" : "ccw"
}

function twistHorizontal(cube, i, turns = 1, direction = "cw") {
    rotateHorizontal(cube, i, turns, direction)

    if (i === 0) {
        rotateFace(cube, "U", turns, direction)
    } else if (i === 2) {
        rotateFace(cube, "D", turns, oppositeDirection(direction))
    }

    return cube
}

function twistVertical(cube, i, turns = 1, direction = "cw") {
    rotateVertical(cube, i, turns, direction)

    if (i === 0) {
        rotateFace(cube, "L", turns, direction)
    } else if (i === 2) {
        rotateFace(cube, "R", turns, oppositeDirection(direction))
    }

    return cube
}

function faceOrigin(face) {
    const key = typeof face === "string" ? face.toUpperCase() : face
    switch (key) {
    case 1:
    case "U":
        return [0, 3]
    case 2:
    case "L":
        return [3, 0]
    case 3:
    case "F":
        return [3, 3]
    case 4:
    case "R":
        return [3, 6]
    case 5:
    case "B":
        return [3, 9]
    case 6:
    case "D":
        return [6, 3]
    default:
        throw new Error(`Unknown face: ${face}`)
    }
}

function getFace(cube, face) {
    const [r, c] = faceOrigin(face)
    const points = [
        [r, c], [r, c + 1], [r, c + 2],
        [r + 1, c + 2],
        [r + 2, c + 2], [r + 2, c + 1], [r + 2, c],
        [r + 1, c],
    ]

    return points.map(([row, col]) => cube.grid[row][col]).join("")
}

function setFace(cube, face, edge) {
    if (edge.length !== 8) throw new Error("Face edge string must be length 8")

    const [r, c] = faceOrigin(face)
    const points = [
        [r, c], [r, c + 1], [r, c + 2],
        [r + 1, c + 2],
        [r + 2, c + 2], [r + 2, c + 1], [r + 2, c],
        [r + 1, c],
    ]

    points.forEach(([row, col], idx) => {
        cube.grid[row][col] = edge[idx]
    })

    return cube
}

function rotateFace(cube, face, turns = 1, direction = "cw") {
    const quarterTurns = normalizeQuarterTurns(turns, direction)
    const current = getFace(cube, face)
    const rotated = rotateRightByChunk(current, 2, quarterTurns)
    return setFace(cube, face, rotated)
}

module.exports = {
    rubiks,
    createRubiks,
    mapReplace,
    normalizeQuarterTurns,
    rotateRightByChunk,
    getHorizontal,
    setHorizontal,
    rotateHorizontal,
    twistHorizontal,
    getVertical,
    setVertical,
    rotateVertical,
    twistVertical,
    faceOrigin,
    getFace,
    setFace,
    rotateFace,
}
