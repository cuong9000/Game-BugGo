// Warehouse v2; fixed authored data verified offline.
export default {
  "id": 27,
  "name": "Hai công tắc nối tiếp",
  "hint": "Thả kiện trái để mở cửa trên. Kiện phải mới tới được nút mở cửa dưới.",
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
      "id": "left-weight",
      "type": "Counterweight",
      "role": "weight",
      "position": [
        -2.5,
        5.7
      ],
      "radius": 0.24
    },
    {
      "id": "right-weight",
      "type": "Counterweight",
      "role": "weight",
      "position": [
        2.5,
        5.7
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
      "id": "left-weight-rope",
      "body": "left-weight",
      "anchor": [
        -2.5,
        7.2
      ],
      "length": 1.5,
      "type": "distance"
    },
    {
      "id": "right-weight-rope",
      "body": "right-weight",
      "anchor": [
        2.5,
        7.2
      ],
      "length": 1.5,
      "type": "distance"
    }
  ],
  "objects": [
    {
      "id": "switch-a",
      "type": "PressureSwitch",
      "position": [
        -2.5,
        3.6
      ],
      "w": 0.8,
      "h": 0.2,
      "activates": [
        "access-door"
      ]
    },
    {
      "id": "access-door",
      "type": "MovingDoor",
      "position": [
        2.5,
        4.4
      ],
      "w": 1.2,
      "h": 0.25,
      "requires": "switch-a",
      "offset": [
        1.8,
        0
      ],
      "openSpeed": 2
    },
    {
      "id": "switch-b",
      "type": "PressureSwitch",
      "position": [
        2.5,
        2.9
      ],
      "w": 0.8,
      "h": 0.2,
      "activates": [
        "final-door"
      ]
    },
    {
      "id": "final-door",
      "type": "MovingDoor",
      "position": [
        0,
        2.6
      ],
      "w": 3,
      "h": 0.25,
      "requires": "switch-b",
      "offset": [
        3.4,
        0
      ],
      "openSpeed": 2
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
        "id": "left-weight-rope",
        "tick": 0
      },
      {
        "kind": "cut",
        "id": "right-weight-rope",
        "tick": 45
      },
      {
        "kind": "cut",
        "id": "b",
        "tick": 100
      },
      {
        "kind": "cut",
        "id": "a",
        "tick": 170
      }
    ],
    "durationTicks": 243,
    "verifiedStars": 3,
    "expectedEvents": [
      "switch:switch-a",
      "switch:switch-b"
    ]
  },
  "optimalCuts": 4,
  "prey": [
    0,
    5.8
  ],
  "target": [
    0,
    1.722522738854766
  ]
};
