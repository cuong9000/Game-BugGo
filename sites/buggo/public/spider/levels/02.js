// Garden v2 authored configuration; physical replay verified offline.
export default {
  "id": 2,
  "name": "Bên trái trước",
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
        1.072614307807427,
        1.6351886407190228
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
  "objects": [],
  "stars": [
    [
      0.18159,
      4.29546
    ],
    [
      0.60117,
      3.53699
    ],
    [
      0.8954,
      2.48188
    ]
  ],
  "hint": "Cắt tơ trái trước. Đợi ruồi nghiêng sang phải rồi cắt sợi còn lại.",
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
        "tick": 24
      }
    ],
    "durationTicks": 70,
    "expectedEvents": [],
    "verifiedStars": 3
  },
  "prey": [
    0,
    4.5
  ],
  "target": [
    1.072614307807427,
    1.6351886407190228
  ],
  "optimalCuts": 2,
  "special": false,
  "difficulty": "Easy",
  "contentVersion": "garden-v2"
};
