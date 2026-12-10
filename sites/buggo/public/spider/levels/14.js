// Forest v2 authored configuration; actual fixed-step replay verified offline.
export default {
  "id": 14,
  "name": "Khi quạt đổi chỗ",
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
        1.9695460893595265,
        2.4934926342368082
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
      "id": "east",
      "type": "WindFan",
      "position": [
        -1.5,
        4
      ],
      "w": 1.4,
      "h": 5,
      "force": [
        4,
        0
      ],
      "motion": {
        "x": 2,
        "speed": 1.5
      }
    },
    {
      "id": "west",
      "type": "WindFan",
      "position": [
        1.5,
        4
      ],
      "w": 1.4,
      "h": 5,
      "force": [
        -4,
        0
      ],
      "motion": {
        "x": -2,
        "speed": 1.5,
        "phase": 1.4
      }
    }
  ],
  "stars": [
    [
      0.33682,
      4.55381
    ],
    [
      0.9738,
      4.37024
    ],
    [
      1.48963,
      3.44924
    ]
  ],
  "hint": "Hai vùng gió di chuyển qua lại. Chờ gió đổi hướng tại ruồi rồi mới cắt tơ chính.",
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
        "tick": 90
      }
    ],
    "durationTicks": 125,
    "verifiedStars": 3,
    "expectedEvents": [
      "wind:east",
      "wind:west"
    ]
  },
  "prey": [
    0,
    4.5
  ],
  "target": [
    1.9695460893595265,
    2.4934926342368082
  ],
  "optimalCuts": 2,
  "special": false,
  "difficulty": "Normal",
  "contentVersion": "forest-v2"
};
