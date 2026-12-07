// Authored level; reference inputs verified with the fixed-step simulator.
export default {
  "id": 23,
  "name": "Crosswind",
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
        0.8774410785180927,
        1.341212117334865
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
      "id": "fan",
      "type": "WindFan",
      "position": [
        0,
        3
      ],
      "w": 4,
      "h": 4,
      "force": [
        3,
        0
      ]
    }
  ],
  "stars": [
    [
      0.16964,
      3.88929
    ],
    [
      0.37734,
      3.14158
    ],
    [
      0.57087,
      2.44488
    ]
  ],
  "hint": "Luồng gió ngang sẽ đưa ruồi sang phải.",
  "solution": {
    "actions": [
      {
        "kind": "cut",
        "id": "a",
        "tick": 0
      }
    ],
    "durationTicks": 44,
    "expectedEvents": [
      "wind:fan"
    ],
    "verifiedStars": 3
  },
  "prey": [
    0,
    4.5
  ],
  "target": [
    0.8774410785180927,
    1.341212117334865
  ],
  "optimalCuts": 1,
  "special": false,
  "difficulty": "Hard"
};
