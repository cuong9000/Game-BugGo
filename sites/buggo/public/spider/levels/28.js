// Authored level; reference inputs verified with the fixed-step simulator.
export default {
  "id": 28,
  "name": "Switch and Door",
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
      "id": "switch",
      "type": "PressureSwitch",
      "position": [
        0,
        3.7
      ],
      "w": 0.8,
      "h": 0.15,
      "activates": [
        "door"
      ]
    },
    {
      "id": "door",
      "type": "MovingDoor",
      "position": [
        0,
        2.7
      ],
      "w": 1.8,
      "h": 0.2,
      "requires": "switch",
      "offset": [
        2.2,
        0
      ],
      "openSpeed": 3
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
  "hint": "Chạm công tắc trước khi tới cánh cửa.",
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
      "switch:switch",
      "switch:door"
    ],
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
  "difficulty": "Hard"
};
