// Warehouse v2; fixed authored data verified offline.
export default {
  "id": 25,
  "name": "Khe bánh răng",
  "hint": "Quan sát hai thanh bánh răng quay. Thả ruồi khi khe giữa mở rộng.",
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
      "id": "gear-left",
      "type": "RotatingGear",
      "visualStyle": "warehouse-rotor",
      "position": [
        -0.95,
        3
      ],
      "w": 1.7,
      "h": 0.2,
      "spin": 0.8
    },
    {
      "id": "gear-right",
      "type": "RotatingGear",
      "visualStyle": "warehouse-rotor",
      "position": [
        0.95,
        3
      ],
      "w": 1.7,
      "h": 0.2,
      "spin": -0.8
    }
  ],
  "stars": [
    [
      0,
      5.30959
    ],
    [
      0,
      4.68139
    ],
    [
      0,
      2.4955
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
        "tick": 25
      }
    ],
    "durationTicks": 98,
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
