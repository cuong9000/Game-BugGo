// Authored level; reference inputs verified with the fixed-step simulator.
export default {
  "id": 45,
  "name": "Beetle Crossing",
  "world": 5,
  "chapter": 5,
  "worldName": "Vương quốc côn trùng",
  "worldTone": "#e2a84b",
  "environment": "kingdom",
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
      "id": "beetle",
      "type": "BeetleObstacle",
      "position": [
        0,
        2.6
      ],
      "radius": 0.45,
      "motion": {
        "x": 1.5,
        "speed": 2.2
      }
    }
  ],
  "stars": [
    [
      0,
      3.88929
    ],
    [
      0,
      3.14158
    ],
    [
      0,
      2.44488
    ]
  ],
  "hint": "Chờ bọ cánh cứng rời khỏi đường rơi.",
  "solution": {
    "actions": [
      {
        "kind": "cut",
        "id": "a",
        "tick": 0
      }
    ],
    "durationTicks": 44,
    "expectedEvents": [],
    "verifiedStars": 3
  },
  "prey": [
    0,
    4.5
  ],
  "target": [
    0,
    1.341212117334865
  ],
  "optimalCuts": 1,
  "special": false,
  "difficulty": "Master"
};
