// Authored level; reference inputs verified with the fixed-step simulator.
export default {
  "id": 43,
  "name": "Golden Guest First",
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
      "id": "gold",
      "type": "GoldenFly",
      "position": [
        -1.3,
        4.5
      ]
    },
    {
      "id": "fly",
      "type": "Fly",
      "position": [
        1.3,
        4.5
      ]
    }
  ],
  "targets": [
    {
      "id": "royal",
      "position": [
        -1.3,
        1
      ],
      "accepts": [
        "gold"
      ]
    },
    {
      "id": "regular",
      "position": [
        1.3,
        2
      ],
      "accepts": [
        "fly"
      ]
    }
  ],
  "ropes": [
    {
      "id": "a",
      "body": "gold",
      "anchor": [
        -1.3,
        6.3
      ],
      "length": 1.8,
      "type": "distance"
    },
    {
      "id": "b",
      "body": "fly",
      "anchor": [
        1.3,
        6.3
      ],
      "length": 1.8,
      "type": "distance"
    }
  ],
  "objects": [],
  "stars": [
    [
      -1.3,
      2.95703
    ],
    [
      1.3,
      3.82769
    ],
    [
      1.3,
      3.05076
    ]
  ],
  "hint": "Ruồi vàng phải tới trước: thả ruồi thường muộn hơn.",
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
        "tick": 45
      }
    ],
    "durationTicks": 83,
    "expectedEvents": [],
    "verifiedStars": 3
  },
  "captureOrder": [
    "gold",
    "fly"
  ],
  "prey": [
    -1.3,
    4.5
  ],
  "target": [
    -1.3,
    1
  ],
  "optimalCuts": 2,
  "special": false,
  "difficulty": "Master"
};
