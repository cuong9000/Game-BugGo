// Forest v2 authored configuration; actual fixed-step replay verified offline.
export default {
  "id": 15,
  "name": "Bóng nâng lên cao",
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
        -0.6,
        4.5
      ]
    }
  ],
  "targets": [
    {
      "id": "spider",
      "position": [
        -0.6,
        6.265180786242356
      ],
      "radius": 0.6
    }
  ],
  "ropes": [
    {
      "id": "a",
      "body": "fly",
      "anchor": [
        -0.6,
        6.3
      ],
      "length": 1.7999999999999998,
      "type": "distance"
    },
    {
      "id": "b",
      "body": "fly",
      "anchor": [
        -1.4,
        6.4
      ],
      "length": 2.3615528128088306,
      "type": "distance"
    }
  ],
  "objects": [
    {
      "id": "bubble",
      "type": "FloatingBubble",
      "position": [
        -0.6,
        3.1
      ],
      "radius": 0.55,
      "lift": 18
    }
  ],
  "stars": [
    [
      -0.6,
      4.00365
    ],
    [
      -0.6,
      2.46037
    ],
    [
      -0.6,
      5.26374
    ]
  ],
  "hint": "Thả ruồi vào bong bóng. Khi bóng đã nâng qua các sao, chạm để làm vỡ.",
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
      },
      {
        "kind": "pop",
        "id": "bubble",
        "tick": 122
      }
    ],
    "durationTicks": 130,
    "verifiedStars": 3,
    "expectedEvents": [
      "bubble:bubble",
      "pop:bubble"
    ]
  },
  "prey": [
    -0.6,
    4.5
  ],
  "target": [
    -0.6,
    6.265180786242356
  ],
  "optimalCuts": 2,
  "special": false,
  "difficulty": "Normal",
  "contentVersion": "forest-v2"
};
