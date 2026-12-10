// Garden v2 authored configuration; physical replay verified offline.
export default {
  "id": 7,
  "name": "Sợi tơ đàn hồi",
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
        0.2,
        4.5
      ]
    }
  ],
  "targets": [
    {
      "id": "spider",
      "position": [
        0.2,
        1.6725919001808813
      ],
      "radius": 0.6
    }
  ],
  "ropes": [
    {
      "id": "a",
      "body": "fly",
      "anchor": [
        0.2,
        6.3
      ],
      "length": 1,
      "type": "elastic",
      "stiffness": 26,
      "damping": 1
    }
  ],
  "objects": [],
  "stars": [
    [
      0.2,
      4.8306
    ],
    [
      0.2,
      4.14018
    ],
    [
      0.2,
      2.47644
    ]
  ],
  "hint": "Sợi tơ xanh co lại sẽ nâng ruồi lên. Cắt tơ để thả ruồi qua ba sao.",
  "solution": {
    "actions": [
      {
        "kind": "cut",
        "id": "a",
        "tick": 30
      }
    ],
    "durationTicks": 79,
    "expectedEvents": [
      "elastic:a"
    ],
    "verifiedStars": 3
  },
  "prey": [
    0.2,
    4.5
  ],
  "target": [
    0.2,
    1.6725919001808813
  ],
  "optimalCuts": 1,
  "special": false,
  "difficulty": "Easy",
  "contentVersion": "garden-v2"
};
