// Authored level; reference inputs verified with the fixed-step simulator.
export default {
  "id": 41,
  "name": "Two Flies One Spider",
  "world": 5,
  "chapter": 5,
  "worldName": "Vương quốc côn trùng",
  "worldTone": "#e2a84b",
  "environment": "kingdom",
  "roundSeconds": 20,
  "gravity": [
    0,
    -10.8
  ],
  "bodies": [
    {
      "id": "left",
      "type": "Fly",
      "position": [
        -0.9,
        4.5
      ],
      "velocity": [
        1.14,
        0
      ]
    },
    {
      "id": "right",
      "type": "Fly",
      "position": [
        0.9,
        4.5
      ],
      "velocity": [
        -1.14,
        0
      ]
    }
  ],
  "targets": [
    {
      "id": "spider",
      "position": [
        0,
        1.15
      ]
    }
  ],
  "ropes": [
    {
      "id": "a",
      "body": "left",
      "anchor": [
        -0.9,
        6.3
      ],
      "length": 1.8,
      "type": "distance"
    },
    {
      "id": "b",
      "body": "right",
      "anchor": [
        0.9,
        6.3
      ],
      "length": 1.8,
      "type": "distance"
    }
  ],
  "objects": [],
  "stars": [
    [
      -0.32019,
      3.05076
    ],
    [
      0.4681,
      3.6957
    ],
    [
      0.21003,
      2.44488
    ]
  ],
  "hint": "Hai ruồi có quán tính hướng vào giữa. Thả cả hai tới cùng nhện.",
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
        "tick": 0
      }
    ],
    "durationTicks": 45,
    "expectedEvents": [],
    "verifiedStars": 3
  },
  "prey": [
    -0.9,
    4.5
  ],
  "target": [
    0,
    1.15
  ],
  "optimalCuts": 2,
  "special": false,
  "difficulty": "Master"
};
