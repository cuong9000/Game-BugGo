// Warehouse v2; fixed authored data verified offline.
export default {
  "id": 23,
  "name": "Dọn hòn đá treo",
  "hint": "Hòn đá chặn đường rơi. Thả đá trước, chờ lối trống rồi thả ruồi.",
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
        0,
        3.5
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
        0,
        5
      ],
      "length": 1.5,
      "type": "distance"
    }
  ],
  "objects": [
    {
      "id": "rail-left",
      "type": "WoodenBlock",
      "position": [
        -1.1,
        2.6
      ],
      "w": 0.4,
      "h": 1.8
    },
    {
      "id": "rail-right",
      "type": "WoodenBlock",
      "position": [
        1.1,
        2.6
      ],
      "w": 0.4,
      "h": 1.8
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
        "tick": 45
      },
      {
        "kind": "cut",
        "id": "a",
        "tick": 110
      }
    ],
    "durationTicks": 183,
    "verifiedStars": 3,
    "expectedEvents": []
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
