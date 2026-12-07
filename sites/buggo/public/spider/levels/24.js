// Authored level; reference inputs verified with the fixed-step simulator.
export default {
  "id": 24,
  "name": "Against the Wind",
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
      ],
      "velocity": [
        4,
        0
      ]
    }
  ],
  "targets": [
    {
      "id": "spider",
      "position": [
        2.177473683393146,
        1.341212117334865
      ]
    }
  ],
  "ropes": [
    {
      "id": "a",
      "body": "fly",
      "anchor": [
        0,
        6.3
      ],
      "length": 1.8,
      "type": "distance"
    }
  ],
  "objects": [
    {
      "id": "fan",
      "type": "WindFan",
      "position": [
        0,
        3
      ],
      "w": 6,
      "h": 4,
      "force": [
        -2.8,
        0
      ]
    }
  ],
  "stars": [
    [
      0.73694,
      4.27597
    ],
    [
      1.3998,
      3.55199
    ],
    [
      1.81493,
      2.65843
    ]
  ],
  "hint": "Giữ quán tính ban đầu để vượt luồng gió ngược.",
  "solution": {
    "actions": [
      {
        "kind": "cut",
        "id": "a",
        "tick": 0
      }
    ],
    "durationTicks": 44,
    "expectedEvents": [
      "wind:fan"
    ],
    "verifiedStars": 3
  },
  "prey": [
    0,
    4.5
  ],
  "target": [
    2.177473683393146,
    1.341212117334865
  ],
  "optimalCuts": 1,
  "special": false,
  "difficulty": "Hard"
};
