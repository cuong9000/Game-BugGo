// Garden v2 authored configuration; physical replay verified offline.
export default {
  "id": 9,
  "name": "Ba sợi tơ một lối đi",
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
        -0.4,
        4.8
      ]
    }
  ],
  "targets": [
    {
      "id": "spider",
      "position": [
        2.1912316705673995,
        2.258139992820844
      ],
      "radius": 0.6
    }
  ],
  "ropes": [
    {
      "id": "a",
      "body": "fly",
      "anchor": [
        -2.4,
        6.4
      ],
      "length": 2.56124969497314,
      "type": "distance"
    },
    {
      "id": "middle",
      "body": "fly",
      "anchor": [
        0,
        6.5
      ],
      "length": 1.746424919657298,
      "type": "distance"
    },
    {
      "id": "b",
      "body": "fly",
      "anchor": [
        2.4,
        6.4
      ],
      "length": 3.2249030993194197,
      "type": "distance"
    }
  ],
  "objects": [],
  "stars": [
    [
      -0.15282,
      4.42944
    ],
    [
      0.55823,
      3.75276
    ],
    [
      1.55861,
      3.00851
    ]
  ],
  "hint": "Cắt tơ trái và tơ giữa. Giữ sợi bên phải đủ lâu để lấy đà tới nhện.",
  "solution": {
    "actions": [
      {
        "kind": "cut",
        "id": "a",
        "tick": 0
      },
      {
        "kind": "cut",
        "id": "middle",
        "tick": 18
      },
      {
        "kind": "cut",
        "id": "b",
        "tick": 72
      }
    ],
    "durationTicks": 94,
    "expectedEvents": [],
    "verifiedStars": 3
  },
  "prey": [
    -0.4,
    4.8
  ],
  "target": [
    2.1912316705673995,
    2.258139992820844
  ],
  "optimalCuts": 3,
  "special": false,
  "difficulty": "Easy",
  "contentVersion": "garden-v2"
};
