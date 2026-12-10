// Forest v2 authored configuration; actual fixed-step replay verified offline.
export default {
  "id": 11,
  "name": "Chiếc nấm đầu tiên",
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
        4.5
      ]
    }
  ],
  "targets": [
    {
      "id": "spider",
      "position": [
        0,
        5.3011373055515545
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
        6.3
      ],
      "length": 1.7999999999999998,
      "type": "distance"
    },
    {
      "id": "b",
      "body": "fly",
      "anchor": [
        -0.8,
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
        0,
        2.2
      ],
      "w": 1.6,
      "h": 0.18,
      "boost": 9
    }
  ],
  "stars": [
    [
      0,
      4.00365
    ],
    [
      0,
      3.47574
    ],
    [
      0,
      3.0059
    ]
  ],
  "hint": "Cắt tơ phụ trước, rồi thả ruồi xuống nấm. Nấm sẽ bật ruồi lên nhện.",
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
      "bounce:m1"
    ]
  },
  "prey": [
    0,
    4.5
  ],
  "target": [
    0,
    5.3011373055515545
  ],
  "optimalCuts": 2,
  "special": false,
  "difficulty": "Normal",
  "contentVersion": "forest-v2"
};
