// Forest v2 authored configuration; actual fixed-step replay verified offline.
export default {
  "id": 19,
  "name": "Hai dòng gió ngược",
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
        4.7
      ]
    }
  ],
  "targets": [
    {
      "id": "spider",
      "position": [
        0.40428966155630175,
        0.9761141626721995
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
        6.5
      ],
      "length": 1.7999999999999998,
      "type": "distance"
    },
    {
      "id": "b",
      "body": "fly",
      "anchor": [
        -0.8,
        6.6
      ],
      "length": 2.3615528128088292,
      "type": "distance"
    }
  ],
  "objects": [
    {
      "id": "rightward",
      "type": "WindFan",
      "position": [
        -0.6,
        3
      ],
      "w": 2.8,
      "h": 2,
      "force": [
        4,
        0
      ]
    },
    {
      "id": "leftward",
      "type": "WindFan",
      "position": [
        1.45,
        1.9
      ],
      "w": 2.3,
      "h": 2,
      "force": [
        -4.5,
        0
      ]
    }
  ],
  "stars": [
    [
      0,
      4.20365
    ],
    [
      0.04237,
      3.34158
    ],
    [
      0.23746,
      2.06049
    ]
  ],
  "hint": "Hai luồng gió cố định đẩy ngược chiều nhau. Thả ruồi đi qua cả hai vùng.",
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
    "durationTicks": 58,
    "verifiedStars": 3,
    "expectedEvents": [
      "wind:rightward",
      "wind:leftward"
    ]
  },
  "prey": [
    0,
    4.7
  ],
  "target": [
    0.40428966155630175,
    0.9761141626721995
  ],
  "optimalCuts": 2,
  "special": false,
  "difficulty": "Normal",
  "contentVersion": "forest-v2"
};
