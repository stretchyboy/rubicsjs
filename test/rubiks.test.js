const test = require("node:test")
const assert = require("node:assert/strict")

const { rubiks, mapReplace } = require("../rubiks")

function demoCube() {
    return rubiks`   ABC      
   DEF      
   GHI      
JKLMNOPQRSTU
VWXYZabcdefg
hijklmnopqrs
   tuv      
   wxy      
   z01      `
}

const baseStr = [
         "   ABC      ",
         "   DEF      ",
         "   GHI      ",
         "JKLMNOPQRSTU",
         "VWXYZabcdefg",
         "hijklmnopqrs",
         "   tuv      ",
         "   wxy      ",
         "   z01      ",
      ].join("\n")

test("horizontal slices", () => {
    const start = rubiks`   111      
   111      
   111      
222333444555
222333444555
222333444555
   666      
   666      
   666      `

    assert.equal(start.getHorizontal(0), "222333444555")
    assert.equal(start.getHorizontal(1), "222333444555")
    assert.equal(start.getHorizontal(2), "222333444555")
})

test("vertical slices", () => {
    const start = rubiks`   111      
   111      
   111      
222333444555
222333444555
222333444555
   666      
   666      
   666      `

    assert.equal(start.getVertical(0), "111333666555")
    assert.equal(start.getVertical(1), "111333666555")
    assert.equal(start.getVertical(2), "111333666555")
})

test("demo vertical", () => {
   const demo = demoCube()

    assert.equal(demo.getVertical(0), "ADGMYktwzsgU")
    assert.equal(demo.getVertical(1), "BEHNZlux0rfT")
    assert.equal(demo.getVertical(2), "CFIOamvy1qeS")


})



test("demo horizontal", () => {
   const demo = demoCube()

    assert.equal(demo.getHorizontal(0), "JKLMNOPQRSTU")
    assert.equal(demo.getHorizontal(1), "VWXYZabcdefg")
    assert.equal(demo.getHorizontal(2), "hijklmnopqrs")
})


test("face extraction", () => {
    const start = rubiks`   111      
   111      
   111      
222333444555
222333444555
222333444555
   666      
   666      
   666      `

    const demo = demoCube()

    assert.equal(start.getFace(1), "11111111")
    assert.equal(demo.getFace(1), "ABCFIHGD")
    assert.equal(demo.getFace(2), "JKLXjihV")
    assert.equal(demo.getFace(3), "MNOamlkY")
})

test("full-cycle rotations return snapshot", () => {
   const demo = demoCube()

    const snapshot = demo.toString()

    demo.rotateHorizontal(1).rotateHorizontal(1).rotateHorizontal(1).rotateHorizontal(1)
    assert.equal(demo.toString(), snapshot)

    demo.rotateVertical(2).rotateVertical(2).rotateVertical(2).rotateVertical(2)
    assert.equal(demo.toString(), snapshot)

    demo.rotateFace("F").rotateFace("F").rotateFace("F").rotateFace("F")
    assert.equal(demo.toString(), snapshot)
})

test("single clockwise horizontal turn on demo", () => {
   const demo = demoCube()

   demo.rotateHorizontal(1)

   assert.equal(
      demo.toString(),
      [
         "   ABC      ",
         "   DEF      ",
         "   GHI      ",
         "JKLMNOPQRSTU",
         "efgVWXYZabcd",
         "hijklmnopqrs",
         "   tuv      ",
         "   wxy      ",
         "   z01      ",
      ].join("\n"),
   )
})

test("single clockwise vertical turn on demo", () => {
   const demo = demoCube()

   demo.rotateVertical(0)
   assert.equal(demo.getVertical(0), "sgUADGMYktwz")
})

test("single clockwise face turn on demo", () => {
   const demo = demoCube()

   demo.rotateFace("F")

   assert.equal(
      demo.toString(),
      [
         "   ABC      ",
         "   DEF      ",
         "   GHI      ",
         "JKLkYMPQRSTU",
         "VWXlZNbcdefg",
         "hijmaOnopqrs",
         "   tuv      ",
         "   wxy      ",
         "   z01      ",
      ].join("\n"),
   )
})
https://cloud.ibm.com/iam/apikeys?bss_account=952fc7dad0544862a921fee4630e8563
test("twistHorizontal rotates row and adjacent face for edge layers", () => {
   const topTwist = demoCube()
   const topExpected = demoCube()

   topTwist.twistHorizontal(0)
   topExpected.rotateHorizontal(0).rotateFace("U", 1, "cw")
   assert.equal(topTwist.toString(), topExpected.toString())

   const bottomTwist = demoCube()
   const bottomExpected = demoCube()

   bottomTwist.twistHorizontal(2)
   bottomExpected.rotateHorizontal(2).rotateFace("D", 1, "ccw")
   assert.equal(bottomTwist.toString(), bottomExpected.toString())
})

test("twistVertical rotates column and adjacent face for edge layers", () => {
   const leftTwist = demoCube()
   const leftExpected = demoCube()

   leftTwist.twistVertical(0)
   leftExpected.rotateVertical(0).rotateFace("L", 1, "cw")
   assert.equal(leftTwist.toString(), leftExpected.toString())

   const rightTwist = demoCube()
   const rightExpected = demoCube()

   rightTwist.twistVertical(2)
   rightExpected.rotateVertical(2).rotateFace("R", 1, "ccw")
   assert.equal(rightTwist.toString(), rightExpected.toString())
})

test("twist middle layers do not rotate adjacent faces", () => {
   const horizontalTwist = demoCube()
   const horizontalExpected = demoCube()

   horizontalTwist.twistHorizontal(1)
   horizontalExpected.rotateHorizontal(1)
   assert.equal(horizontalTwist.toString(), horizontalExpected.toString())

   const verticalTwist = demoCube()
   const verticalExpected = demoCube()

   verticalTwist.twistVertical(1)
   verticalExpected.rotateVertical(1)
   assert.equal(verticalTwist.toString(), verticalExpected.toString())
})

test("string conversion and mapReplace", () => {
    const start = rubiks`   111      
   111      
   111      
222333444555
222333444555
222333444555
   666      
   666      
   666      `

    assert.equal(String(start), start.toNetString())
    assert.equal(`${start}`, start.toNetString())

    const replaced = mapReplace("0123\n4---\n5---", "abc\ndef")
    assert.equal(replaced, "0123\n4abc\n5def")
})
