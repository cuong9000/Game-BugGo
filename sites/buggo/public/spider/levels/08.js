// Garden v2 authored configuration; physical replay verified offline.
export default {
  "id": 8,
  "name": "Đừng chạm gai",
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
        -0.3,
        4.7
      ]
    }
  ],
  "targets": [
    {
      "id": "spider",
      "position": [
        2.757403739158062,
        1.9816665480229534
      ],
      "radius": 0.6
    }
  ],
  "ropes": [
    {
      "id": "a",
      "body": "fly",
      "anchor": [
        -2.1,
        6.4
      ],
      "length": 2.47588368062799,
      "type": "distance"
    },
    {
      "id": "b",
      "body": "fly",
      "anchor": [
        1.8,
        6.4
      ],
      "length": 2.7018512172212596,
      "type": "distance"
    }
  ],
  "objects": [
    {
      "id": "garden-spikes",
      "type": "SpikeTrap",
      "position": [
        -0.3,
        2.8
      ],
      "w": 1.2,
      "h": 0.35
    }
  ],
  "stars": [
    [
      0.01616,
      4.37074
    ],
    [
      0.87408,
      3.86176
    ],
    [
      1.96205,
      3.07352
    ]
  ],
  "hint": "Không thả thẳng xuống gai. Cắt tơ trái, đu qua bên phải rồi thả xuống nhện.",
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
        "tick": 57
      }
    ],
    "durationTicks": 93,
    "expectedEvents": [],
    "verifiedStars": 3
  },
  "prey": [
    -0.3,
    4.7
  ],
  "target": [
    2.757403739158062,
    1.9816665480229534
  ],
  "optimalCuts": 2,
  "special": false,
  "difficulty": "Easy",
  "contentVersion": "garden-v2"
};
