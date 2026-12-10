// Garden v2 authored configuration; physical replay verified offline.
export default {
  "id": 10,
  "name": "Người bạn của khu vườn",
  "world": 1,
  "chapter": 1,
  "worldName": "Khu vườn xanh",
  "worldTone": "#79b86b",
  "environment": "garden",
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
        2.296547641326241,
        2.145214372860923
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
        6.4
      ],
      "length": 2.7586228448267445,
      "type": "distance"
    },
    {
      "id": "b",
      "body": "fly",
      "anchor": [
        1.8,
        6.3
      ],
      "length": 1.6,
      "type": "elastic",
      "stiffness": 14,
      "damping": 0.8
    }
  ],
  "objects": [
    {
      "id": "final-spikes",
      "type": "SpikeTrap",
      "position": [
        0,
        2.7
      ],
      "w": 1.4,
      "h": 0.35
    }
  ],
  "stars": [
    [
      0.39222,
      4.41332
    ],
    [
      0.92771,
      4.12447
    ],
    [
      1.60419,
      3.42417
    ]
  ],
  "hint": "Giữ tơ đàn hồi bên phải để kéo ruồi vòng qua gai. Quan sát trước khi cắt sợi cuối.",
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
        "tick": 25
      }
    ],
    "durationTicks": 53,
    "expectedEvents": [
      "elastic:b"
    ],
    "verifiedStars": 3
  },
  "prey": [
    0,
    4.5
  ],
  "target": [
    2.296547641326241,
    2.145214372860923
  ],
  "optimalCuts": 2,
  "special": true,
  "difficulty": "Easy",
  "contentVersion": "garden-v2"
};
