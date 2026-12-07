// Authored level; reference inputs verified with the fixed-step simulator.
export default {
  "id": 46,
  "name": "Dragonfly Breeze",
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
        1.0756383172008854,
        1.3447942695440673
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
      "id": "dragonfly",
      "type": "DragonflyWindZone",
      "position": [
        -0.5,
        3.1
      ],
      "w": 4,
      "h": 4,
      "force": [
        3,
        2
      ]
    }
  ],
  "stars": [
    [
      0.20468,
      3.89961
    ],
    [
      0.45545,
      3.16403
    ],
    [
      0.69913,
      2.44922
    ]
  ],
  "hint": "Đôi cánh chuồn chuồn tạo luồng gió chếch lên.",
  "solution": {
    "actions": [
      {
        "kind": "cut",
        "id": "a",
        "tick": 0
      }
    ],
    "durationTicks": 49,
    "expectedEvents": [
      "wind:dragonfly"
    ],
    "verifiedStars": 3
  },
  "prey": [
    0,
    4.5
  ],
  "target": [
    1.0756383172008854,
    1.3447942695440673
  ],
  "optimalCuts": 1,
  "special": false,
  "difficulty": "Master"
};
