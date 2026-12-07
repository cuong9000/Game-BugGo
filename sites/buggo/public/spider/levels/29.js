// Authored level; reference inputs verified with the fixed-step simulator.
export default {
  "id": 29,
  "name": "Domino Workshop",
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
        -1.6126540275764005,
        5.285341739839513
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
        3.8
      ],
      "w": 0.8,
      "h": 0.15,
      "activates": [
        "door",
        "fan"
      ]
    },
    {
      "id": "door",
      "type": "MovingDoor",
      "position": [
        0,
        2.4
      ],
      "w": 1.8,
      "h": 0.2,
      "requires": "switch",
      "offset": [
        2.5,
        0
      ],
      "openSpeed": 3
    },
    {
      "id": "fan",
      "type": "WindFan",
      "position": [
        0,
        3
      ],
      "w": 3,
      "h": 3,
      "force": [
        2,
        0
      ],
      "requires": "switch"
    },
    {
      "id": "spring",
      "type": "Spring",
      "position": [
        1.2,
        1.7
      ],
      "w": 2,
      "h": 0.18,
      "boost": 7
    }
  ],
  "stars": [
    [
      0.02906,
      3.31449
    ],
    [
      0.01106,
      2.22422
    ],
    [
      -0.64237,
      3.53677
    ]
  ],
  "hint": "Công tắc mở cửa và quạt; dùng lò xo để kết thúc chuỗi.",
  "solution": {
    "actions": [
      {
        "kind": "cut",
        "id": "a",
        "tick": 0
      }
    ],
    "durationTicks": 59,
    "expectedEvents": [
      "switch:switch",
      "wind:fan",
      "bounce:spring"
    ],
    "verifiedStars": 3
  },
  "prey": [
    0,
    4.5
  ],
  "target": [
    -1.6126540275764005,
    5.285341739839513
  ],
  "optimalCuts": 1,
  "special": false,
  "difficulty": "Hard"
};
