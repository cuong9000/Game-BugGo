// Forest v2 authored configuration; actual fixed-step replay verified offline.
export default {
  "id": 13,
  "name": "Làn gió ngang",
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
        0.7409808119919501,
        1.1643789471249073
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
      "id": "crosswind",
      "type": "WindFan",
      "position": [
        0,
        2.8
      ],
      "w": 5,
      "h": 3.2,
      "force": [
        4,
        0
      ]
    }
  ],
  "stars": [
    [
      0.02521,
      4.10365
    ],
    [
      0.15493,
      3.41449
    ],
    [
      0.45468,
      2.20289
    ]
  ],
  "hint": "Cắt tơ và để làn gió đưa ruồi sang phải qua những ngôi sao.",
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
    "durationTicks": 56,
    "verifiedStars": 3,
    "expectedEvents": [
      "wind:crosswind"
    ]
  },
  "prey": [
    0,
    4.6
  ],
  "target": [
    0.7409808119919501,
    1.1643789471249073
  ],
  "optimalCuts": 2,
  "special": false,
  "difficulty": "Normal",
  "contentVersion": "forest-v2"
};
