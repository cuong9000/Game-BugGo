// Authored level; reference inputs verified with the fixed-step simulator.
export default {
  "id": 17,
  "name": "Moving Mushroom",
  "world": 2,
  "chapter": 2,
  "worldName": "Rừng nấm",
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
        0.004727655550592846,
        5.335862979836231
      ]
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
      "length": 1.8,
      "type": "distance"
    }
  ],
  "objects": [
    {
      "id": "m1",
      "type": "MovingMushroom",
      "position": [
        0,
        2.3
      ],
      "w": 1.8,
      "h": 0.18,
      "boost": 8,
      "motion": {
        "x": 0.8,
        "speed": 2
      }
    }
  ],
  "stars": [
    [
      0,
      3.62531
    ],
    [
      0.00473,
      2.64433
    ],
    [
      0.00473,
      3.95393
    ]
  ],
  "hint": "Đón cây nấm khi nó đi qua đường rơi.",
  "solution": {
    "actions": [
      {
        "kind": "cut",
        "id": "a",
        "tick": 0
      }
    ],
    "durationTicks": 49,
    "expectedEvents": [
      "bounce:m1"
    ],
    "verifiedStars": 3
  },
  "prey": [
    0,
    4.5
  ],
  "target": [
    0.004727655550592846,
    5.335862979836231
  ],
  "optimalCuts": 1,
  "special": false,
  "difficulty": "Normal"
};
