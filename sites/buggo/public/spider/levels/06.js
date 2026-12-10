// Garden v2 authored configuration; physical replay verified offline.
export default {
  "id": 6,
  "name": "Chọn lối bên trái",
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
        0.3,
        4.6
      ]
    }
  ],
  "targets": [
    {
      "id": "spider",
      "position": [
        -2.284944852356836,
        1.6279720179583954
      ],
      "radius": 0.6
    }
  ],
  "ropes": [
    {
      "id": "a",
      "body": "fly",
      "anchor": [
        -1.6,
        6.1
      ],
      "length": 2.420743687382041,
      "type": "distance"
    },
    {
      "id": "b",
      "body": "fly",
      "anchor": [
        2.3,
        6.4
      ],
      "length": 2.6907248094147422,
      "type": "distance"
    }
  ],
  "objects": [],
  "stars": [
    [
      0.02506,
      4.30579
    ],
    [
      -0.63446,
      3.87526
    ],
    [
      -1.40396,
      3.11986
    ]
  ],
  "hint": "Nhện chờ ở bên trái. Cắt tơ phải để lấy đà về phía ba ngôi sao.",
  "solution": {
    "actions": [
      {
        "kind": "cut",
        "id": "b",
        "tick": 0
      },
      {
        "kind": "cut",
        "id": "a",
        "tick": 48
      }
    ],
    "durationTicks": 88,
    "expectedEvents": [],
    "verifiedStars": 3
  },
  "prey": [
    0.3,
    4.6
  ],
  "target": [
    -2.284944852356836,
    1.6279720179583954
  ],
  "optimalCuts": 2,
  "special": false,
  "difficulty": "Easy",
  "contentVersion": "garden-v2"
};
