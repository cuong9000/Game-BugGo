// Warehouse v2; fixed authored data verified offline.
export default {
  "id": 29,
  "name": "Đá đánh nút mở cửa",
  "hint": "Thả hòn đá bên trái xuống nút. Đợi cửa trượt sang bên rồi thả ruồi.",
  "world": 3,
  "chapter": 3,
  "worldName": "Nhà kho bỏ hoang",
  "worldTone": "#c58b58",
  "environment": "warehouse",
  "roundSeconds": 20,
  "gravity": [
    0,
    -4.8
  ],
  "difficulty": "Hard",
  "contentVersion": "warehouse-v2",
  "special": false,
  "bodies": [
    {
      "id": "fly",
      "type": "Fly",
      "position": [
        0,
        5.8
      ]
    },
    {
      "id": "rock",
      "type": "FallingRock",
      "role": "weight",
      "position": [
        -1.9,
        5.6
      ],
      "radius": 0.24
    }
  ],
  "targets": [
    {
      "id": "spider",
      "position": [
        0,
        1.722522738854766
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
        7.3
      ],
      "length": 1.5,
      "type": "distance"
    },
    {
      "id": "b",
      "body": "fly",
      "anchor": [
        -0.8,
        7.4
      ],
      "length": 2.088854381999832,
      "type": "distance"
    },
    {
      "id": "rock-rope",
      "body": "rock",
      "anchor": [
        -1.9,
        7.1
      ],
      "length": 1.5,
      "type": "distance"
    }
  ],
  "objects": [
    {
      "id": "rock-switch",
      "type": "PressureSwitch",
      "position": [
        -1.9,
        3
      ],
      "w": 0.8,
      "h": 0.2,
      "activates": [
        "door"
      ]
    },
    {
      "id": "door",
      "type": "MovingDoor",
      "position": [
        0,
        2.5
      ],
      "w": 3,
      "h": 0.25,
      "requires": "rock-switch",
      "offset": [
        3.4,
        0
      ],
      "openSpeed": 2
    },
    {
      "id": "rock-lane",
      "type": "WoodenBlock",
      "position": [
        -1.2,
        2
      ],
      "w": 0.2,
      "h": 1.4
    }
  ],
  "stars": [
    [
      0,
      5.34478
    ],
    [
      0,
      4.73462
    ],
    [
      0,
      2.58655
    ]
  ],
  "solution": {
    "actions": [
      {
        "kind": "cut",
        "id": "rock-rope",
        "tick": 0
      },
      {
        "kind": "cut",
        "id": "b",
        "tick": 50
      },
      {
        "kind": "cut",
        "id": "a",
        "tick": 120
      }
    ],
    "durationTicks": 193,
    "verifiedStars": 3,
    "expectedEvents": [
      "switch:rock-switch"
    ]
  },
  "optimalCuts": 3,
  "prey": [
    0,
    5.8
  ],
  "target": [
    0,
    1.722522738854766
  ]
};
