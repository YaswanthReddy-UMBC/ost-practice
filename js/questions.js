/*
  Sample question bank for the prototype.
  Each question was rebuilt from the teacher's released-item PDFs.
  keySource: "ohio"   = answer taken from Ohio's scoring guidelines in the PDF
             "solved" = answer worked out while rebuilding; needs the teacher's check
  Math uses \( ... \) for inline and \[ ... \] for display (rendered by KaTeX).
*/
window.OST_TESTS = {
  algebra1: {
    title: "Algebra I · Sample Practice Test",
    questions: [
      {
        id: "a1-arei6-2025-q19",
        type: "mc",
        standard: "A.REI.6",
        source: "Ohio 2025 released item, Question 19",
        keySource: "solved",
        points: 1,
        stem: "Which statement is true about a system of linear equations that has no solution?",
        options: [
          "The graphs of the equations are parallel lines.",
          "The graphs of the equations are the same line.",
          "The graphs of the equations are perpendicular lines.",
          "The graphs of the equations are non-perpendicular intersecting lines."
        ],
        key: 0
      },
      {
        id: "a1-arei10-practice-q19",
        type: "ms",
        standard: "A.REI.10",
        source: "Ohio practice item, Question 19",
        keySource: "solved",
        points: 1,
        stem: "An equation is shown.<div class=\"math-display\">\\(y = \\dfrac{1}{2}x + \\dfrac{3}{4}\\)</div>Select all of the points that are contained in the graph of the equation.",
        options: [
          "\\(\\left(0,\\ \\dfrac{1}{2}\\right)\\)",
          "\\(\\left(0,\\ \\dfrac{3}{4}\\right)\\)",
          "\\(\\left(\\dfrac{3}{4},\\ 0\\right)\\)",
          "\\(\\left(\\dfrac{3}{4},\\ \\dfrac{1}{2}\\right)\\)",
          "\\(\\left(\\dfrac{1}{2},\\ 1\\right)\\)"
        ],
        key: [1, 4]
      },
      {
        id: "a1-fif1-2022-q12",
        type: "ms",
        standard: "F.IF.1",
        source: "Ohio 2022 released item, Question 12",
        keySource: "solved",
        points: 1,
        stem: "Select all of the relations that represent a function.",
        options: [
          "\\(\\{(0, 10), (4, 7), (5, 5), (7, 4), (7, 8)\\}\\)",
          "\\(\\{(0, 5), (3, 9), (6, 2), (9, 2), (15, 2)\\}\\)",
          "<table class=\"mini-table\"><tr><th><i>x</i></th><th><i>y</i></th></tr><tr><td>0</td><td>−3</td></tr><tr><td>4</td><td>−3</td></tr><tr><td>7</td><td>−3</td></tr></table>",
          "<table class=\"mini-table\"><tr><th><i>x</i></th><th><i>y</i></th></tr><tr><td>4</td><td>5</td></tr><tr><td>4</td><td>8</td></tr><tr><td>4</td><td>0</td></tr></table>",
          "<img src=\"img/fif1-graph-a.png\" alt=\"Graph of a curve that rises from lower left to upper right, passing through the origin\" class=\"choice-img\">",
          "<img src=\"img/fif1-graph-b.png\" alt=\"Graph of a W-shaped curve with both ends rising\" class=\"choice-img\">"
        ],
        key: [1, 2, 4, 5]
      },
      {
        id: "a1-fif2-2021-q26",
        type: "table",
        layout: "split",
        standard: "F.IF.2",
        source: "Ohio 2021 released item, Question 26",
        keySource: "solved",
        points: 2,
        partial: [{ min: 2, points: 1 }],
        partialNote: "Partial-credit rule assumed: 2 points for all four cells, 1 point for two or three.",
        stem: "Complete the table using the function \\(f(x) = 2(x + 2) + 4x\\).",
        columns: ["\\(x\\)", "\\(f(x)\\)"],
        rows: [
          [{ given: "0" }, { input: 0 }],
          [{ input: 1 }, { given: "16" }],
          [{ given: "10" }, { input: 2 }],
          [{ input: 3 }, { given: "94" }]
        ],
        key: ["4", "2", "64", "15"]
      },
      {
        id: "a1-arei6-practice-q27",
        type: "equation",
        standard: "A.REI.6",
        source: "Ohio practice item, Question 27",
        keySource: "ohio",
        points: 1,
        stem: "A theater sells tickets for a concert. Tickets for lower-level seats sell for $35 each, and tickets for upper-level seats sell for $25 each. The theater sells 350 tickets for $10,250.<br><br>How many tickets of each type were sold?",
        boxes: [{ label: "Lower level tickets:" }, { label: "Upper level tickets:" }],
        key: ["150", "200"]
      },
      {
        id: "a1-sid2-2022-q16",
        type: "equation",
        standard: "S.ID.2",
        source: "Ohio 2022 released item, Question 16",
        keySource: "solved",
        points: 1,
        stem: "Rasheed and Valentina each read 10 books. The total number of pages of each book they read is represented in the box plots shown.<div class=\"figure\"><img src=\"img/sid2-boxplot.png\" alt=\"Box plots of total pages per book for Rasheed and Valentina on a scale from 200 to 450\" style=\"width:420px\"></div>What is the difference in the median number of total pages per book Rasheed and Valentina read?",
        boxes: [{ label: "" }],
        key: ["50"]
      },
      {
        id: "a1-fif4-2022-q23",
        type: "graph",
        layout: "split",
        standard: "F.IF.4",
        source: "Ohio 2022 released item, Question 23",
        keySource: "solved",
        points: 1,
        stem: "The function \\(f(x)\\) is linear and has the following attributes:<ul><li>a negative slope;</li><li>a \\(y\\)-intercept of \\(-4\\).</li></ul>Use the Add Arrow tool to create the function.",
        grid: { min: -10, max: 10, label: 2 },
        tools: ["delete", "point", "arrow"],
        key: { kind: "line", through: [0, -4], slope: "negative", example: [[0, -4], [2, -6]] },
        keyNote: "Any line through (0, −4) with a negative slope is correct. One example is shown."
      }
    ]
  },

  geometry: {
    title: "Geometry · Sample Practice Test",
    questions: [
      {
        id: "g-gco9-2024-q23",
        type: "mc",
        standard: "G.CO.9",
        source: "Ohio 2024 released item, Question 23",
        keySource: "solved",
        points: 1,
        stem: "Lines \\(j\\) and \\(k\\) intersect to form angles 1, 2, 3, and 4, as shown.<div class=\"figure\"><img src=\"img/gco9-lines.png\" alt=\"Lines j and k intersecting, forming angles 1, 2, 3 and 4\" style=\"width:210px\"></div>Eliot is trying to complete the proof that angle 3 is congruent to angle 1. First, he notes that angles 1 and 2 form a linear pair, as do angles 2 and 3. Next, he notes that the measures of angles 1 and 2 have a sum of 180 degrees because they are supplementary. Next, he notes that the measures of angles 2 and 3 have a sum of 180 degrees because they are supplementary.<br><br>Which statement should be the next step in Eliot’s proof?",
        options: [
          "Angles 1 and 4 form a linear pair.",
          "Angles 1 and 2 each have a measure of 90 degrees.",
          "The measure of angle 1 and the measure of angle 3 have a sum of 180 degrees by substitution.",
          "The sum of the measures of angles 1 and 2 is equal to the sum of the measures of angles 2 and 3 by substitution."
        ],
        key: 3
      },
      {
        id: "g-gco7-2017-q18",
        type: "ms",
        standard: "G.CO.7",
        source: "Ohio 2017 released item, Question 18",
        keySource: "solved",
        points: 1,
        stem: "Triangle ABC is reflected across the line \\(y = 2x\\) to form triangle RST.<br><br>Select all of the true statements.",
        options: [
          "\\(\\overline{AB} = \\overline{RS}\\)",
          "\\(\\overline{AB} = 2 \\bullet \\overline{RS}\\)",
          "\\(\\triangle ABC \\sim \\triangle RST\\)",
          "\\(\\triangle ABC \\cong \\triangle RST\\)",
          "\\(m\\angle BAC = m\\angle SRT\\)",
          "\\(m\\angle BAC = 2 \\bullet m\\angle SRT\\)"
        ],
        key: [0, 2, 3, 4]
      },
      {
        id: "g-gco7-2024-q5",
        type: "inline",
        standard: "G.CO.7",
        source: "Ohio 2024 released item, Question 5",
        keySource: "solved",
        points: 1,
        stem: "",
        text: "Alfred correctly explains a correspondence between two triangles.<br><br>Select a word or phrase for each blank to complete Alfred’s argument.<br><br>1. Suppose triangle ABC is congruent to triangle DEF.<br><br>2. Then there is a series of rigid motions that maps triangle ABC onto triangle DEF.<br><br>3. Any {{0}} of a triangle preserves the distances between every pair of corresponding points in the triangle.<br><br>4. Therefore, if two triangles are congruent, then corresponding angles have {{1}} and corresponding sides have {{2}}",
        menus: [
          ["rotations, reflections, and dilations", "translations, rotations, and reflections", "translations, rotations, reflections, and dilations"],
          ["the same measure", "proportional, but unequal measures,"],
          ["the same length.", "proportional, but unequal lengths."]
        ],
        key: [1, 0, 0]
      },
      {
        id: "g-gco9-2021-q37",
        type: "dragdrop",
        layout: "split",
        standard: "G.CO.9",
        source: "Ohio 2021 released item, Question 37",
        keySource: "solved",
        points: 1,
        stem: "A diagram is shown, where \\(k \\parallel l\\) and \\(m\\) is a transversal.<div class=\"figure\"><img src=\"img/gco9-transversal.png\" alt=\"Parallel lines k and l cut by transversal m, forming angles 1 through 6\" style=\"width:287px\"></div>",
        prompt: "Move statements and reasons to the table to prove that \\(\\angle 1 \\cong \\angle 5\\).",
        headers: ["Statements", "Reasons"],
        rows: [
          ["1. \\(k \\parallel l\\)", "1. Given"],
          [{ zone: "s2", num: "2." }, "2. Corresponding angles are congruent."],
          [{ zone: "s3", num: "3." }, { zone: "r3", num: "3." }],
          ["4. \\(\\angle 1 \\cong \\angle 5\\)", { zone: "r4", num: "4." }]
        ],
        tiles: [
          "\\(\\angle 1 \\cong \\angle 2\\)", "\\(\\angle 1 \\cong \\angle 3\\)", "\\(\\angle 1 \\cong \\angle 4\\)", "\\(\\angle 2 \\cong \\angle 3\\)",
          "\\(\\angle 2 \\cong \\angle 4\\)", "\\(\\angle 2 \\cong \\angle 5\\)", "\\(\\angle 2 \\cong \\angle 6\\)", "\\(\\angle 3 \\cong \\angle 4\\)",
          "\\(\\angle 3 \\cong \\angle 5\\)", "\\(\\angle 4 \\cong \\angle 5\\)", "\\(\\angle 4 \\cong \\angle 6\\)",
          "Transitive property", "Symmetric property",
          "Vertical angles are congruent.",
          "Straight angles form a linear pair.",
          "Corresponding angles are congruent.",
          "Alternate exterior angles are congruent."
        ],
        key: { s2: 1, s3: 8, r3: 13, r4: 11 }
      },
      {
        id: "g-gco5-practice-q3",
        type: "graph",
        layout: "split",
        standard: "G.CO.5",
        source: "Ohio practice item, Question 3",
        keySource: "solved",
        points: 1,
        stem: "Quadrilateral BCDE is shown on the coordinate grid.<br><br>Keisha reflects the figure across the line \\(y = x\\) to create B′C′D′E′.<br><br>Use the Connect Line tool to draw quadrilateral B′C′D′E′.",
        grid: { min: -10, max: 10, label: 2 },
        tools: ["delete", "point", "connect"],
        preset: { polygons: [{ points: [[3, -3], [9, -4], [10, -10], [2, -5]], labels: ["B", "C", "D", "E"] }] },
        key: { kind: "polygon", vertices: [[-3, 3], [-4, 9], [-10, 10], [-5, 2]] },
        keyNote: "B′(−3, 3), C′(−4, 9), D′(−10, 10), E′(−5, 2), connected in order."
      }
    ]
  }
};
