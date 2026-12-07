// Authored level; reference inputs verified with the fixed-step simulator.
export default {
  "id": 42,
  "name": "Matching Spiders",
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
        -1.3,
        4.5
      ],
      "color": 7973563
    },
    {
      "id": "right",
      "type": "Fly",
      "position": [
        1.3,
        4.8
      ],
      "color": 12358072
    }
  ],
  "targets": [
    {
      "id": "spider-left",
      "position": [
        -1.3,
        1.341212117334865
      ],
      "accepts": [
        "left"
      ],
      "color": 7973563
    },
    {
      "id": "spider-right",
      "position": [
        1.3,
        1.3643789471249075
      ],
      "accepts": [
        "right"
      ],
      "color": 12358072
    }
  ],
  "ropes": [
    {
      "id": "a",
      "body": "left",
      "anchor": [
        -1.3,
        6.3
      ],
      "length": 1.8,
      "type": "distance"
    },
    {
      "id": "b",
      "body": "right",
      "anchor": [
        1.3,
        6.6
      ],
      "length": 1.8,
      "type": "distance"
    }
  ],
  "objects": [],
  "stars": [
    [
      -1.3,
      3.05076
    ],
    [
      1.3,
      3.85199
    ],
    [
      1.3,
      2.63377
    ]
  ],
  "hint": "Mỗi ruồi có một nhện tương ứng. Quan sát vị trí hai đích.",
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
        "tick": 15
      }
    ],
    "durationTicks": 61,
    "expectedEvents": [],
    "verifiedStars": 3
  },
  "prey": [
    -1.3,
    4.5
  ],
  "target": [
    -1.3,
    1.341212117334865
  ],
  "optimalCuts": 2,
  "special": false,
  "difficulty": "Master"
};
