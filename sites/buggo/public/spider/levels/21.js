// Authored level; reference inputs verified with the fixed-step simulator.
export default {
  "id": 21,
  "name": "Crate Bypass",
  "world": 3,
  "chapter": 3,
  "worldName": "Nhà kho bỏ hoang",
  "worldTone": "#c58b58",
  "environment": "warehouse",
  "roundSeconds": 20,
  "gravity": [
    0,
    -10.8
  ],
  "bodies": [
    {
      "id": "fly",
      "type": "Fly",
      "position": [
        0,
        4.5
      ]
    }
  ],
  "targets": [
    {
      "id": "spider",
      "position": [
        2.238104890804066,
        1.2771723984366743
      ]
    }
  ],
  "ropes": [
    {
      "id": "a",
      "body": "fly",
      "anchor": [
        -2,
        6.25
      ],
      "length": 2.66,
      "type": "distance"
    },
    {
      "id": "b",
      "body": "fly",
      "anchor": [
        2,
        6.25
      ],
      "length": 2.66,
      "type": "distance"
    }
  ],
  "objects": [
    {
      "id": "crate",
      "type": "WoodenBlock",
      "position": [
        0,
        2.7
      ],
      "w": 1.6,
      "h": 1
    }
  ],
  "stars": [
    [
      0.55091,
      4.01937
    ],
    [
      1.25948,
      3.33459
    ],
    [
      1.72805,
      2.51446
    ]
  ],
  "hint": "Lấy đà đu sang bên để vượt chiếc thùng.",
  "solution": {
    "actions": [
      {
        "kind": "cut",
        "id": "a",
        "tick": 0
      },
      {
        "kind": "cut",
        "id": "b",
        "tick": 28
      }
    ],
    "durationTicks": 60,
    "expectedEvents": [],
    "verifiedStars": 3
  },
  "prey": [
    0,
    4.5
  ],
  "target": [
    2.238104890804066,
    1.2771723984366743
  ],
  "optimalCuts": 2,
  "special": false,
  "difficulty": "Hard"
};
