// Authored level; reference inputs verified with the fixed-step simulator.
export default {
  "id": 50,
  "name": "Royal Web Finale",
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
      "id": "gold",
      "type": "GoldenFly",
      "position": [
        -1.6,
        4.5
      ]
    },
    {
      "id": "fly",
      "type": "Fly",
      "position": [
        1.6,
        4.5
      ]
    }
  ],
  "targets": [
    {
      "id": "royal",
      "position": [
        -1.6,
        5.956177461652835
      ],
      "accepts": [
        "gold"
      ]
    },
    {
      "id": "regular",
      "position": [
        1.3433415956405177,
        5.219951193382902
      ],
      "accepts": [
        "fly"
      ]
    }
  ],
  "ropes": [
    {
      "id": "a",
      "body": "gold",
      "anchor": [
        -1.6,
        6.3
      ],
      "length": 1.8,
      "type": "distance"
    },
    {
      "id": "b",
      "body": "fly",
      "anchor": [
        1.6,
        6.3
      ],
      "length": 1.8,
      "type": "distance"
    }
  ],
  "objects": [
    {
      "id": "bubble",
      "type": "FloatingBubble",
      "position": [
        -1.6,
        3.1
      ],
      "radius": 0.55,
      "lift": 18
    },
    {
      "id": "switch",
      "type": "PressureSwitch",
      "position": [
        1.6,
        3.7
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
        1.6,
        2.7
      ],
      "w": 1.4,
      "h": 0.2,
      "requires": "switch",
      "offset": [
        2.2,
        0
      ],
      "openSpeed": 3
    },
    {
      "id": "fan",
      "type": "WindFan",
      "position": [
        1.6,
        3
      ],
      "w": 3,
      "h": 3,
      "force": [
        -1.3,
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
      "w": 2.3,
      "h": 0.18,
      "boost": 7
    }
  ],
  "stars": [
    [
      -1.6,
      2.94569
    ],
    [
      1.56846,
      2.8604
    ],
    [
      1.4675,
      3.12349
    ]
  ],
  "hint": "Đưa ruồi vàng lên bằng bong bóng trước. Sau đó cho ruồi thường qua cửa và lò xo.",
  "solution": {
    "actions": [
      {
        "kind": "cut",
        "id": "a",
        "tick": 0
      },
      {
        "kind": "pop",
        "id": "bubble",
        "tick": 110
      },
      {
        "kind": "cut",
        "id": "b",
        "tick": 160
      }
    ],
    "durationTicks": 216,
    "expectedEvents": [
      "bubble:bubble",
      "pop:bubble",
      "switch:switch",
      "wind:fan",
      "bounce:spring"
    ],
    "verifiedStars": 3
  },
  "captureOrder": [
    "gold",
    "fly"
  ],
  "prey": [
    -1.6,
    4.5
  ],
  "target": [
    -1.6,
    5.956177461652835
  ],
  "optimalCuts": 2,
  "special": true,
  "difficulty": "Final Challenge"
};
