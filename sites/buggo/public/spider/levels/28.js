// Warehouse v2; fixed authored data verified offline.
export default {
  "id": 28,
  "name": "Băng chuyền lấy đà",
  "hint": "Thả xuống băng chuyền. Tơ dài giữ ruồi đu ra khỏi mép; cắt tơ sau khi đã lấy đà.",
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
        -1.2,
        5.3
      ]
    }
  ],
  "targets": [
    {
      "id": "spider",
      "position": [
        2.442015537620914,
        1.989756387375911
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
        6.5
      ],
      "length": 3.6970562748477143,
      "type": "distance"
    },
    {
      "id": "b",
      "body": "fly",
      "anchor": [
        -1.2,
        6.9
      ],
      "length": 1.6000000000000005,
      "type": "distance"
    }
  ],
  "objects": [
    {
      "id": "belt",
      "type": "ConveyorBelt",
      "position": [
        -1.1,
        3
      ],
      "w": 2.1,
      "h": 0.25,
      "speed": 2.8
    },
    {
      "id": "crate",
      "type": "WoodenBlock",
      "position": [
        -2.7,
        2.1
      ],
      "w": 0.6,
      "h": 1
    }
  ],
  "stars": [
    [
      -1.2,
      4.84478
    ],
    [
      -1.2,
      4.23462
    ],
    [
      1.94613,
      2.49914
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
    "durationTicks": 155,
    "verifiedStars": 3,
    "expectedEvents": [
      "platform:belt"
    ]
  },
  "optimalCuts": 2,
  "prey": [
    -1.2,
    5.3
  ],
  "target": [
    2.442015537620914,
    1.989756387375911
  ]
};
