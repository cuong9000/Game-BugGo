// Authored level; reference inputs verified with the fixed-step simulator.
export default {
  "id": 47,
  "name": "Turn Gravity",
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
        5.838721110765407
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
      "id": "gravity",
      "type": "GravitySwitch",
      "position": [
        0,
        3.6
      ],
      "w": 0.9,
      "h": 0.15,
      "gravity": [
        0,
        10.8
      ]
    }
  ],
  "stars": [
    [
      0,
      3.76466
    ],
    [
      0,
      3.46524
    ],
    [
      0,
      4.45269
    ]
  ],
  "hint": "Chạm công tắc tím để đổi chiều trọng lực.",
  "solution": {
    "actions": [
      {
        "kind": "cut",
        "id": "a",
        "tick": 0
      }
    ],
    "durationTicks": 82,
    "expectedEvents": [
      "gravity:gravity"
    ],
    "verifiedStars": 3
  },
  "prey": [
    0,
    4.5
  ],
  "target": [
    0,
    5.838721110765407
  ],
  "optimalCuts": 1,
  "special": false,
  "difficulty": "Master"
};
