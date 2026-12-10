// Warehouse v2; fixed authored data verified offline.
export default {
  "id": 26,
  "name": "Nhịp điện an toàn",
  "hint": "Đợi dải điện qua nhịp sáng rồi tắt. Thả ruồi trong khoảng an toàn.",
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
    }
  ],
  "objects": [
    {
      "id": "electric",
      "type": "ElectricTrap",
      "position": [
        0,
        3
      ],
      "w": 2,
      "h": 0.22,
      "period": 3,
      "warningSeconds": 0.4,
      "activeSeconds": 1,
      "phase": 1.2
    },
    {
      "id": "side-crate",
      "type": "WoodenBlock",
      "position": [
        1.5,
        2.4
      ],
      "w": 0.6,
      "h": 1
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
        "id": "b",
        "tick": 0
      },
      {
        "kind": "cut",
        "id": "a",
        "tick": 120
      }
    ],
    "durationTicks": 193,
    "verifiedStars": 3,
    "expectedEvents": []
  },
  "optimalCuts": 2,
  "prey": [
    0,
    5.8
  ],
  "target": [
    0,
    1.722522738854766
  ]
};
