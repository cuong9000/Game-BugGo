// Authored level; reference inputs verified with the fixed-step simulator.
export default {
  "id": 26,
  "name": "Cargo Lift",
  "world": 3,
  "chapter": 3,
  "worldName": "Nhà kho bỏ hoang",
  "worldTone": "#c58b58",
  "environment": "warehouse",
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
        0.3827449900599631,
        2.9947049777578334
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
      "id": "lift",
      "type": "MovingPlatform",
      "position": [
        0,
        2.5
      ],
      "w": 2,
      "h": 0.22,
      "motion": {
        "x": 1.6,
        "y": 0.3,
        "speed": 1.1
      }
    }
  ],
  "stars": [
    [
      0,
      4.1531
    ],
    [
      0,
      3.76316
    ],
    [
      0,
      3.31449
    ]
  ],
  "hint": "Đáp lên bệ nâng và đi cùng chuyển động của nó.",
  "solution": {
    "actions": [
      {
        "kind": "cut",
        "id": "a",
        "tick": 0
      }
    ],
    "durationTicks": 35,
    "expectedEvents": [
      "platform:lift"
    ],
    "verifiedStars": 3
  },
  "prey": [
    0,
    4.5
  ],
  "target": [
    0.3827449900599631,
    2.9947049777578334
  ],
  "optimalCuts": 1,
  "special": false,
  "difficulty": "Hard"
};
