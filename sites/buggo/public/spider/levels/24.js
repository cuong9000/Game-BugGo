// Warehouse v2; fixed authored data verified offline.
export default {
  "id": 24,
  "name": "Cân hàng mở chốt",
  "hint": "Cắt dây vật nặng để chạm mặt cân. Cửa mở rồi mới thả ruồi.",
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
      "id": "weight",
      "type": "Counterweight",
      "role": "weight",
      "position": [
        -2.3,
        5.4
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
      "id": "weight-rope",
      "body": "weight",
      "anchor": [
        -2.3,
        6.9
      ],
      "length": 1.5,
      "type": "distance"
    }
  ],
  "objects": [
    {
      "id": "scale",
      "type": "PressureSwitch",
      "position": [
        -2.3,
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
        2.7
      ],
      "w": 3,
      "h": 0.25,
      "requires": "scale",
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
        "id": "weight-rope",
        "tick": 0
      },
      {
        "kind": "cut",
        "id": "b",
        "tick": 40
      },
      {
        "kind": "cut",
        "id": "a",
        "tick": 110
      }
    ],
    "durationTicks": 183,
    "verifiedStars": 3,
    "expectedEvents": [
      "switch:scale"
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
