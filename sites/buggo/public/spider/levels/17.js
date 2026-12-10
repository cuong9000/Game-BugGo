// Forest v2 authored configuration; actual fixed-step replay verified offline.
export default {
  "id": 17,
  "name": "Mũ nấm dạo bước",
  "world": 2,
  "chapter": 2,
  "worldName": "Rừng nấm kỳ bí",
  "worldTone": "#9b7ac9",
  "environment": "forest",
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
        4.6
      ]
    }
  ],
  "targets": [
    {
      "id": "spider",
      "position": [
        0.0029142503858541335,
        5.370737525536067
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
        6.3999999999999995
      ],
      "length": 1.7999999999999998,
      "type": "distance"
    },
    {
      "id": "b",
      "body": "fly",
      "anchor": [
        -0.8,
        6.5
      ],
      "length": 2.3615528128088306,
      "type": "distance"
    }
  ],
  "objects": [
    {
      "id": "moving-cap",
      "type": "MovingMushroom",
      "position": [
        0,
        2.3
      ],
      "w": 2,
      "h": 0.18,
      "boost": 8,
      "motion": {
        "x": 0.7,
        "speed": 1.5
      }
    }
  ],
  "stars": [
    [
      0,
      4.10365
    ],
    [
      0,
      3.57574
    ],
    [
      0.00291,
      3.10023
    ]
  ],
  "hint": "Nấm đang đi qua lại. Quan sát trước khi thả ruồi lên mũ nấm.",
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
        "tick": 12
      }
    ],
    "durationTicks": 60,
    "verifiedStars": 3,
    "expectedEvents": [
      "bounce:moving-cap"
    ]
  },
  "prey": [
    0,
    4.6
  ],
  "target": [
    0.0029142503858541335,
    5.370737525536067
  ],
  "optimalCuts": 2,
  "special": false,
  "difficulty": "Normal",
  "contentVersion": "forest-v2"
};
