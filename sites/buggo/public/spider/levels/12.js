// Forest v2 authored configuration; actual fixed-step replay verified offline.
export default {
  "id": 12,
  "name": "Hai nhịp bật",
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
        -0.8,
        4.5
      ]
    }
  ],
  "targets": [
    {
      "id": "spider",
      "position": [
        1.1059319355290398,
        5.044347751791933
      ],
      "radius": 0.6
    }
  ],
  "ropes": [
    {
      "id": "a",
      "body": "fly",
      "anchor": [
        -0.8,
        6.3
      ],
      "length": 1.7999999999999998,
      "type": "distance"
    },
    {
      "id": "b",
      "body": "fly",
      "anchor": [
        -1.6,
        6.4
      ],
      "length": 2.3615528128088306,
      "type": "distance"
    }
  ],
  "objects": [
    {
      "id": "m1",
      "type": "MushroomBouncePad",
      "position": [
        -0.8,
        2.2
      ],
      "w": 1.2,
      "h": 0.18,
      "boost": 1.5,
      "rotation": -0.12,
      "restitution": 0.8
    },
    {
      "id": "m2",
      "type": "MushroomBouncePad",
      "position": [
        1.3,
        3.1
      ],
      "w": 1.6,
      "h": 0.18,
      "boost": 6,
      "restitution": 0.8
    }
  ],
  "stars": [
    [
      -0.8,
      4.00365
    ],
    [
      -0.20552,
      4.114
    ],
    [
      0.9092,
      3.95217
    ]
  ],
  "hint": "Quan sát hai mũ nấm. Thả ruồi để bật liên tiếp qua cả hai.",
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
    "durationTicks": 120,
    "verifiedStars": 3,
    "expectedEvents": [
      "bounce:m1",
      "bounce:m2"
    ]
  },
  "prey": [
    -0.8,
    4.5
  ],
  "target": [
    1.1059319355290398,
    5.044347751791933
  ],
  "optimalCuts": 2,
  "special": false,
  "difficulty": "Normal",
  "contentVersion": "forest-v2"
};
