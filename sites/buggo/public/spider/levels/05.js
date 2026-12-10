// Garden v2 authored configuration; physical replay verified offline.
export default {
  "id": 5,
  "name": "Vòng qua chiếc lá",
  "world": 1,
  "chapter": 1,
  "worldName": "Khu vườn xanh",
  "worldTone": "#79b86b",
  "environment": "garden",
  "roundSeconds": 20,
  "gravity": [
    0,
    -4.8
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
        2.266823826234031,
        1.6822089746800248
      ],
      "radius": 0.6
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
      "length": 2.6575364531836625,
      "type": "distance"
    },
    {
      "id": "b",
      "body": "fly",
      "anchor": [
        2,
        6.25
      ],
      "length": 2.6575364531836625,
      "type": "distance"
    }
  ],
  "objects": [
    {
      "id": "leaf-shield",
      "type": "LeafPlatform",
      "position": [
        0.1,
        2.7
      ],
      "w": 1.7,
      "h": 0.2,
      "rotation": 0.05
    }
  ],
  "stars": [
    [
      0.31717,
      4.19316
    ],
    [
      0.85505,
      3.86838
    ],
    [
      1.70993,
      2.822
    ]
  ],
  "hint": "Tấm lá chắn ở dưới. Lấy đà sang phải để vòng qua mép lá rồi mới thả.",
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
    "durationTicks": 84,
    "expectedEvents": [],
    "verifiedStars": 3
  },
  "prey": [
    0,
    4.5
  ],
  "target": [
    2.266823826234031,
    1.6822089746800248
  ],
  "optimalCuts": 2,
  "special": false,
  "difficulty": "Easy",
  "contentVersion": "garden-v2"
};
