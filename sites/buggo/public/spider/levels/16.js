// Forest v2 authored configuration; actual fixed-step replay verified offline.
export default {
  "id": 16,
  "name": "Bay qua vạt gai",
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
        0.7,
        4.7
      ]
    }
  ],
  "targets": [
    {
      "id": "spider",
      "position": [
        0.7,
        6.957563574297348
      ],
      "radius": 0.6
    }
  ],
  "ropes": [
    {
      "id": "a",
      "body": "fly",
      "anchor": [
        0.7,
        6.5
      ],
      "length": 1.7999999999999998,
      "type": "distance"
    },
    {
      "id": "b",
      "body": "fly",
      "anchor": [
        -0.10000000000000009,
        6.6
      ],
      "length": 2.3615528128088292,
      "type": "distance"
    }
  ],
  "objects": [
    {
      "id": "bubble",
      "type": "FloatingBubble",
      "position": [
        0.7,
        3.3
      ],
      "radius": 0.55,
      "lift": 18
    },
    {
      "id": "spikes",
      "type": "SpikeTrap",
      "position": [
        0.7,
        2.25
      ],
      "w": 1.8,
      "h": 0.3
    }
  ],
  "stars": [
    [
      0.7,
      4.20365
    ],
    [
      0.7,
      2.69341
    ],
    [
      0.7,
      6.00911
    ]
  ],
  "hint": "Bong bóng giữ ruồi phía trên gai và nâng lên cao. Chạm bóng đúng lúc để tới nhện.",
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
        "tick": 126
      }
    ],
    "durationTicks": 134,
    "verifiedStars": 3,
    "expectedEvents": [
      "bubble:bubble",
      "pop:bubble"
    ]
  },
  "prey": [
    0.7,
    4.7
  ],
  "target": [
    0.7,
    6.957563574297348
  ],
  "optimalCuts": 2,
  "special": false,
  "difficulty": "Normal",
  "contentVersion": "forest-v2"
};
