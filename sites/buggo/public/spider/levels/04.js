// Garden v2 authored configuration; physical replay verified offline.
export default {
  "id": 4,
  "name": "Ngôi sao trên cao",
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
        -1.5,
        4.5
      ],
      "velocity": [
        1.3333333333333333,
        -1.3333333333333333
      ]
    }
  ],
  "targets": [
    {
      "id": "spider",
      "position": [
        0.9748609403505726,
        1.7466288703228214
      ],
      "radius": 0.6
    }
  ],
  "ropes": [
    {
      "id": "a",
      "body": "fly",
      "anchor": [
        0,
        6
      ],
      "length": 2.121320343559643,
      "type": "distance"
    }
  ],
  "objects": [],
  "stars": [
    [
      -1.1591,
      4.22335
    ],
    [
      1.69235,
      4.72096
    ],
    [
      -0.49373,
      3.93694
    ]
  ],
  "hint": "Giữ tơ cho ruồi đu lên ngôi sao cao. Khi ruồi quay xuống, hãy cắt để tới nhện.",
  "solution": {
    "actions": [
      {
        "kind": "cut",
        "id": "a",
        "tick": 120
      }
    ],
    "durationTicks": 170,
    "expectedEvents": [],
    "verifiedStars": 3
  },
  "prey": [
    -1.5,
    4.5
  ],
  "target": [
    0.9748609403505726,
    1.7466288703228214
  ],
  "optimalCuts": 1,
  "special": false,
  "difficulty": "Easy",
  "contentVersion": "garden-v2"
};
